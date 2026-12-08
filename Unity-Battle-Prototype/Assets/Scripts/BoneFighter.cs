using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Oujou.Comparison
{
    internal sealed class RigArtwork
    {
        [Serializable]
        internal sealed class Part
        {
            public string name;
            public int x, y, w, h, order;
            public float pivotX, pivotY;
            public Vector2 start, end;
            [NonSerialized] public Sprite sprite;
        }

        [Serializable]
        sealed class Layout
        {
            public float pixel;
            public Part[] parts;
        }

        readonly Dictionary<string, Part> parts = new Dictionary<string, Part>();

        public RigArtwork(string key)
        {
            string path = "Comparison/Rigs/" + key;
            var metadata = Resources.Load<TextAsset>(path + "-rig");
            var atlas = Resources.Load<Texture2D>(path);
            if (!metadata || !atlas) throw new InvalidOperationException("Missing rig artwork for " + key);
            var layout = JsonUtility.FromJson<Layout>(metadata.text);
            atlas.filterMode = FilterMode.Bilinear;
            foreach (var part in layout.parts)
            {
                part.sprite = Sprite.Create(atlas, new Rect(part.x, part.y, part.w, part.h),
                    new Vector2(part.pivotX / part.w, part.pivotY / part.h),
                    layout.pixel * 100, 0, SpriteMeshType.FullRect);
                part.sprite.name = part.name;
                parts.Add(part.name, part);
            }
        }

        public Part this[string name] => parts[name];

        public void Release()
        {
            foreach (var part in parts.Values)
                if (part.sprite) UnityEngine.Object.DestroyImmediate(part.sprite);
        }
    }

    internal sealed class BoneFighter
    {
        sealed class Limb
        {
            readonly Transform upper, lower, tip;
            readonly float upperAngle, lowerAngle, bend;
            public readonly Vector2 Origin;
            public readonly float LengthA, LengthB;

            public Transform Tip => tip;
            public float Reach => LengthA + LengthB - .025f;

            public Limb(Transform parent, string name, RigArtwork.Part a, RigArtwork.Part b,
                Func<Transform, RigArtwork.Part, SpriteRenderer> paint)
            {
                Origin = a.start;
                var upperAxis = b.start - a.start;
                var lowerAxis = b.end - b.start;
                LengthA = upperAxis.magnitude;
                LengthB = lowerAxis.magnitude;
                upperAngle = Angle(upperAxis);
                lowerAngle = Angle(lowerAxis);
                bend = Mathf.Sign(Vector2.SignedAngle(b.end - a.start, upperAxis));
                upper = Joint(parent, name + " / upper");
                lower = Joint(upper, name + " / lower");
                tip = Joint(lower, name + " / contact");
                var skin1 = Joint(upper, a.name);
                var skin2 = Joint(lower, b.name);
                skin1.localRotation = Rotation(-upperAngle);
                skin2.localRotation = Rotation(-lowerAngle);
                paint(skin1, a);
                paint(skin2, b);
            }

            public Vector2 Solve(Vector2 origin, Vector2 target)
            {
                // Solve the lengths in projected board pixels, then pose both
                // actual Transform bones. The texture pieces keep their size.
                Vector2 ray = target - origin;
                float distance = Mathf.Clamp(ray.magnitude, Mathf.Abs(LengthA - LengthB) + .005f,
                    LengthA + LengthB - .005f);
                Vector2 line = ray.sqrMagnitude > .00001f ? ray.normalized : Vector2.down;
                float along = (LengthA * LengthA + distance * distance - LengthB * LengthB) / (2 * distance);
                float height = Mathf.Sqrt(Mathf.Max(0, LengthA * LengthA - along * along));
                Vector2 knee = along * line + bend * height * new Vector2(-line.y, line.x);
                Vector2 end = distance * line;
                float heading = Angle(knee);
                upper.localPosition = Units(origin);
                upper.localRotation = Rotation(heading);
                lower.localPosition = Units(new Vector2(LengthA, 0));
                lower.localRotation = Rotation(Angle(end - knee) - heading);
                tip.localPosition = Units(new Vector2(LengthB, 0));
                return origin + end;
            }
        }

        sealed class Foot
        {
            public Vector2 Ground, From, To;
            public float Progress = 1;
            public bool Swinging => Progress < 1;
            public float Lift, Touch;
            public float Pitch, FromPitch, ToPitch;
        }

        readonly int card;
        float viewScale = 1;
        readonly Transform mirror, hips, chest, weapon, cloth;
        readonly Transform[] boots = new Transform[2];
        readonly SpriteRenderer[] contactShadows = new SpriteRenderer[2];
        readonly SortingGroup sort;
        readonly Limb[] legs = new Limb[2];
        readonly Limb leadArm, secondArm;
        readonly Foot[] feet = { new Foot(), new Foot() };
        readonly List<SpriteRenderer> sprites = new List<SpriteRenderer>();
        readonly Vector2 waist;
        readonly Vector2[] restFeet;
        readonly Transform bowTop, bowBottom;
        readonly LineRenderer bowstring;
        readonly SpriteRenderer nocked;
        readonly float bladeAxis;
        readonly float stepSeconds, swingSeconds, liftHeight;
        int nextFoot;
        float untilStep, walkWeight, depth, stride, side = 1;
        Vector2 lastPosition, travel;
        Vector2 balance;
        bool initialized;
        Color lastTint;

        public GameObject Root { get; }
        public Vector2[] Ankles { get; } = new Vector2[2];
        public Vector2[] Ground { get; } = new Vector2[2];
        public bool[] Support { get; } = new bool[2];
        public Vector3 ArrowTip { get; private set; }
        public float ArrowAngle { get; private set; }

        public BoneFighter(int card, RigArtwork art, Sprite arrow, Sprite footprintShadow, Material stringMaterial)
        {
            this.card = card;
            Root = new GameObject("Bone fighter");
            sort = Root.AddComponent<SortingGroup>();
            mirror = Joint(Root.transform, "Facing");
            hips = Joint(mirror, "Pelvis");
            chest = Joint(hips, "Chest");
            var torso = art["torso"];
            waist = torso.start;
            Paint(chest, torso);
            if (card == 0)
            {
                var cape = art["cloth"];
                cloth = Joint(chest, "Cape shoulder");
                cloth.localPosition = Units(cape.start - waist);
                Paint(cloth, cape);
            }
            legs[0] = new Limb(hips, "Near leg", art["thigh0"], art["shin0"], Paint);
            legs[1] = new Limb(hips, "Far leg", art["thigh1"], art["shin1"], Paint);
            for (int i = 0; i < boots.Length; i++)
            {
                boots[i] = Joint(legs[i].Tip, "Boot");
                Paint(boots[i], art["boot" + i]).sortingOrder++;
                var shade = Joint(Root.transform, "Boot contact shadow").gameObject.AddComponent<SpriteRenderer>();
                shade.sprite = footprintShadow;
                shade.sortingOrder = -1;
                float width = card == 2 ? 11.0f : card == 1 ? 6.2f : 7.8f;
                shade.transform.localScale = new Vector3(width / footprintShadow.rect.width,
                    width * .48f / footprintShadow.rect.height, 1);
                contactShadows[i] = shade;
            }
            leadArm = new Limb(chest, "Weapon arm", art["armUpper0"], art["armLower0"], Paint);
            weapon = Joint(leadArm.Tip, "Weapon grip");

            if (card == 1)
            {
                secondArm = new Limb(chest, "String arm", art["armUpper1"], art["armLower1"], Paint);
                var top = art["bow0"];
                var bottom = art["bow1"];
                bowTop = BowLimb(top);
                bowBottom = BowLimb(bottom);
                bowstring = Joint(mirror, "Bowstring").gameObject.AddComponent<LineRenderer>();
                bowstring.useWorldSpace = false;
                bowstring.sharedMaterial = stringMaterial;
                bowstring.positionCount = 3;
                bowstring.startWidth = bowstring.endWidth = .0046f;
                bowstring.numCapVertices = 2;
                bowstring.sortingOrder = 10;
                bowstring.startColor = new Color(.99f, .89f, .70f, .99f);
                bowstring.endColor = bowstring.startColor;
                nocked = Joint(mirror, "Nocked arrow").gameObject.AddComponent<SpriteRenderer>();
                nocked.sprite = arrow;
                nocked.transform.localScale = new Vector3(16 / arrow.rect.width, 3.4f / arrow.rect.height, 1);
                nocked.sortingOrder = 12;
            }
            else
            {
                var piece = art[card == 0 ? "blade" : "hammer"];
                bladeAxis = Angle(piece.end - piece.start);
                Paint(weapon, piece);
                if (card == 2)
                {
                    // The other arm is largely behind the breastplate in the
                    // painting. Use the same armour on its shoulder and gauntlet.
                    secondArm = new Limb(chest, "Far hammer arm", art["armUpper0"], art["armLower0"], PaintBackArm);
                }
            }

            stepSeconds = card == 2 ? .31f : card == 1 ? .204f : .243f;
            swingSeconds = stepSeconds * .76f;
            liftHeight = card == 2 ? 1.6f : card == 1 ? 2.0f : 2.45f;
            restFeet = card == 2
                ? new[] { new Vector2(-6.2f, -4.7f), new Vector2(6.3f, 1.8f) }
                : card == 1
                    ? new[] { new Vector2(-4.0f, -2.2f), new Vector2(3.75f, .20f) }
                    : new[] { new Vector2(-3.8f, -2.4f), new Vector2(4.65f, 1.45f) };
        }

        static Transform Joint(Transform parent, string name)
        {
            var joint = new GameObject(name).transform;
            joint.SetParent(parent, false);
            return joint;
        }

        SpriteRenderer Paint(Transform bone, RigArtwork.Part part)
        {
            var renderer = bone.gameObject.AddComponent<SpriteRenderer>();
            renderer.sprite = part.sprite;
            renderer.sortingOrder = part.order;
            sprites.Add(renderer);
            return renderer;
        }

        SpriteRenderer PaintBackArm(Transform bone, RigArtwork.Part part)
        {
            var renderer = Paint(bone, part);
            renderer.sortingOrder = part.order == 7 ? 4 : 9;
            return renderer;
        }

        Transform BowLimb(RigArtwork.Part part)
        {
            var bone = Joint(weapon, part.name);
            Paint(bone, part);
            var tip = Joint(bone, part.name + " string anchor");
            tip.localPosition = Units(part.end - part.start);
            return tip;
        }

        static Vector3 Units(Vector2 pixels) => pixels / 100;
        static float Angle(Vector2 axis) => Mathf.Atan2(axis.y, axis.x) * Mathf.Rad2Deg;
        static Quaternion Rotation(float deg) => Quaternion.Euler(0, 0, deg);
        static float Smooth(float phase) { float t = Mathf.Clamp01(phase); return t * t * (3 - 2 * t); }
        static Vector2 Rotate(Vector2 p, float degrees) => Rotation(degrees) * p;
        static Vector2 Field(System.Numerics.Vector2 p) => new Vector2(p.X, -p.Y);

        Vector2 FacingSpace(Vector2 v) => new Vector2(v.x * side, v.y);

        public void SetViewScale(float scale)
        {
            viewScale = scale;
            Root.transform.localScale = Vector3.one * scale;
        }

        float ProjectAim(Arena.Actor actor, float minWidth, float depthScale)
        {
            var facing = actor.AttackAge >= 0 ? actor.Aim : actor.Direction;
            // Retain a readable three-quarter silhouette for a target on the
            // vertical lane, while rotating the weapon toward the target.
            return Angle(new Vector2(Mathf.Max(minWidth, Mathf.Abs(facing.X)), depth * depthScale));
        }

        public void Advance(Arena.Actor actor)
        {
            Vector2 position = Field(actor.Position);
            Vector2 heading = Field(actor.AttackAge >= 0 ? actor.Aim : actor.Direction);
            float dt = Arena.Step;
            if (!initialized)
            {
                initialized = true;
                lastPosition = position;
                side = Mathf.Abs(heading.x) > .18f ? Mathf.Sign(heading.x) : actor.Team == 0 ? 1 : -1;
                for (int i = 0; i < feet.Length; i++)
                {
                    feet[i].Ground = DesiredFoot(position, i);
                    feet[i].Pitch = PlantPitch(i, heading.y);
                }
            }
            Vector2 velocity = (position - lastPosition) / dt;
            lastPosition = position;
            travel = Vector2.Lerp(travel, velocity, .30f);
            walkWeight = Mathf.MoveTowards(walkWeight, actor.Walking ? 1 : 0, dt / (actor.Walking ? .14f : .12f));
            depth = Mathf.MoveTowards(depth, heading.y, dt * 5);
            if (heading.x * side < -.34f) Turn();
            float timeToStop = Mathf.Max(0, actor.ApproachDistance - velocity.magnitude * dt) / actor.Spec.speed;
            MoveFeet(actor.Walking, position, timeToStop, dt);
            Root.transform.position = Units(position + new Vector2(0, Arena.Height));
            sort.sortingOrder = 10 + (int)actor.Position.Y;
            mirror.localScale = new Vector3(side, 1, 1);

            float wave = Mathf.Sin(stride * Mathf.PI);
            float load = 0, impact = 0, followWeight = 0, recovery = 0;
            if (actor.AttackAge >= 0)
            {
                float charge = actor.AttackAge / actor.Spec.windup;
                recovery = Mathf.Clamp01((actor.AttackAge - actor.Spec.windup) / actor.Spec.recovery);
                load = Smooth(charge / .55f) * (1 - Smooth((charge - .59f) / .41f));
                impact = Smooth((charge - .62f) / .38f) * (1 - Smooth((recovery - .11f) / .60f));
                followWeight = Smooth((charge - .80f) / .20f) * (1 - Smooth((recovery - .27f) / .73f));
            }
            Foot landedFoot = feet[0].Touch >= feet[1].Touch ? feet[0] : feet[1];
            float landingPhase = 1 - landedFoot.Touch;
            float loading = Smooth(landingPhase / .31f) * (1 - Smooth((landingPhase - .41f) / .59f));
            int supportIndex = feet[0].Swinging ? 1 : feet[1].Swinging ? 0 : 1 - nextFoot;
            Foot support = feet[supportIndex];
            Foot swingFoot = feet[1 - supportIndex];
            Vector2 centre = (feet[0].Ground + feet[1].Ground) / 2;
            float commitment = Smooth(swingFoot.Progress / .27f) * (1 - Smooth((swingFoot.Progress - .77f) / .23f));
            Vector2 loadPoint = Vector2.Lerp(centre, support.Ground, commitment * (card == 2 ? .58f : .46f));
            loadPoint = Vector2.Lerp(loadPoint, landedFoot.Ground, loading * (card == 2 ? .61f : .53f));
            Vector2 weightTarget = FacingSpace(loadPoint - position) / viewScale - (restFeet[0] + restFeet[1]) / 2;
            weightTarget = Vector2.ClampMagnitude(weightTarget * new Vector2(.81f, .48f),
                card == 2 ? 3.25f : 2.65f);
            balance = Vector2.Lerp(balance, weightTarget * walkWeight, 1 - Mathf.Exp(-15f * dt));
            Vector2 attackBearing = ContactPoint(actor).normalized;
            Vector2 attackShift = new Vector2(.72f + attackBearing.x * .58f, attackBearing.y * .82f) *
                (impact * (card == 2 ? 3.3f : card == 0 ? 2.5f : .65f) - load * (card == 1 ? .55f : 1.6f));
            float sink = (card == 2 ? 2.22f : 1.46f) * loading * walkWeight;
            var pelvis = waist + balance + attackShift + Vector2.down *
                (sink + .55f * load + followWeight * (card == 2 ? 2.7f : card == 0 ? 1.0f : .26f));
            float hipTurn = (4.0f * wave - balance.x * 1.14f) * walkWeight - 5.4f * load + (card == 1 ? 2 : 9) * impact;
            float chestTurn = -6.8f * wave * walkWeight + (card == 2 ? 18 : card == 0 ? 15 : 8) * load
                - (card == 2 ? 19 : card == 0 ? 22 : 4) * followWeight + balance.x * 2.25f - loading * walkWeight * 3.6f;

            Vector2 reachA = AnkleTarget(0, position) - Rotate(LegSocket(0), hipTurn);
            Vector2 reachB = AnkleTarget(1, position) - Rotate(LegSocket(1), hipTurn);
            pelvis = ReachablePelvis(pelvis, reachA, legs[0].Reach, reachB, legs[1].Reach);
            hips.localPosition = Units(pelvis);
            hips.localRotation = Rotation(hipTurn);
            float hitAge = .095f - actor.HitFlash;
            float flinch = Smooth(hitAge / .021f) * (1 - Smooth((hitAge - .020f) / .075f));
            Vector2 recoil = FacingSpace(Field(actor.HitDirection)) * flinch * (card == 2 ? .9f : 1.6f);
            chest.localPosition = Units(Rotate(recoil, -hipTurn));
            chest.localRotation = Rotation(chestTurn - recoil.x * 4.2f);
            if (cloth) cloth.localRotation = Rotation(7 * wave * walkWeight + 5 * load - 16 * followWeight);
            for (int i = 0; i < legs.Length; i++)
            {
                Vector2 local = Rotate(AnkleTarget(i, position) - pelvis, -hipTurn);
                Vector2 result = legs[i].Solve(LegSocket(i), local);
                // Grounded soles retain their orientation as the shin rotates.
                var boot = feet[i];
                float roll = boot.Swinging ? Mathf.Sin(boot.Progress * 2 * Mathf.PI) * (card == 2 ? 19 : 25) : 0;
                boots[i].localRotation = Rotation(boot.Pitch + roll - LocalDirection(legs[i].Tip));
                result = pelvis + Rotate(result, hipTurn);
                Ankles[i] = position + new Vector2(result.x * side, result.y) * viewScale;
                Ground[i] = feet[i].Ground;
                Support[i] = !feet[i].Swinging;
                float footBottom = card == 2 ? 3.6f : card == 1 ? 2.15f : 2.7f;
                var shade = contactShadows[i];
                shade.transform.localPosition = Units((boot.Ground - position) / viewScale + Vector2.down * footBottom);
                float contact = 1 - Mathf.Clamp01(boot.Lift / liftHeight);
                shade.color = new Color(.01f, .01f, .014f, Mathf.Lerp(.20f, .88f, contact * contact));
            }
            if (card == 1) PoseBow(actor, impact);
            else PoseMelee(actor, recovery, wave);
        }

        Vector2 DesiredFoot(Vector2 position, int index)
        {
            Vector2 rest = restFeet[index];
            return position + new Vector2(rest.x * side, rest.y) * viewScale;
        }

        Vector2 LegSocket(int index) => legs[index].Origin - waist +
            (index == 1 && card == 0 ? Vector2.down * .7f : Vector2.zero);

        static float PlantPitch(int index, float headingDepth) => (index == 0 ? -4 : 5) + headingDepth * 13;

        static Vector2 ReachablePelvis(Vector2 desired, Vector2 a, float lengthA, Vector2 b, float lengthB)
        {
            // Each ankle defines the circle of places its hip can reach
            // without lengthening the leg. Choose the closest common point.
            Vector2 candidate = a + Vector2.ClampMagnitude(desired - a, lengthA);
            if ((candidate - b).sqrMagnitude <= lengthB * lengthB) return candidate;
            candidate = b + Vector2.ClampMagnitude(desired - b, lengthB);
            if ((candidate - a).sqrMagnitude <= lengthA * lengthA) return candidate;
            Vector2 span = b - a;
            float distance = span.magnitude;
            if (distance < .001f) return candidate;
            if (distance > lengthA + lengthB) return a + span * (lengthA / (lengthA + lengthB));
            Vector2 unit = span / distance;
            float along = (lengthA * lengthA - lengthB * lengthB + distance * distance) / (2 * distance);
            Vector2 middle = a + unit * along;
            Vector2 across = new Vector2(-unit.y, unit.x);
            float height = Mathf.Sqrt(Mathf.Max(0, lengthA * lengthA - along * along));
            return middle + across * (Mathf.Sign(Vector2.Dot(across, desired - middle)) * height);
        }

        void Turn()
        {
            side = -side;
            // Preserve both world-space contacts while the body turns.
            (feet[0], feet[1]) = (feet[1], feet[0]);
            nextFoot = 1 - nextFoot;
        }

        void MoveFeet(bool walking, Vector2 position, float timeToStop, float dt)
        {
            untilStep -= dt;
            Vector2 plantTravel = new Vector2(travel.x, travel.y * .76f);
            float clearance = liftHeight * (1 - .33f * Mathf.Max(0, depth));
            for (int i = 0; i < feet.Length; i++)
            {
                var foot = feet[i];
                foot.Touch = Mathf.MoveTowards(foot.Touch, 0, dt / (card == 2 ? .16f : .133f));
                if (!foot.Swinging) continue;
                float swingLeft = swingSeconds * (1 - foot.Progress);
                float settleTime = walking ? Mathf.Min(swingLeft, Mathf.Max(.058f, timeToStop + .028f)) : Mathf.Min(swingLeft, .073f);
                foot.Progress = Mathf.Min(1, foot.Progress + (1 - foot.Progress) * dt / Mathf.Max(dt, settleTime));
                Vector2 destination = DesiredFoot(position, i);
                if (walking) destination += plantTravel * Mathf.Min(timeToStop, swingSeconds * (1 - foot.Progress) + stepSeconds * .42f);
                foot.To = Vector2.Lerp(foot.To, destination, walking ? .32f : .43f);
                foot.Ground = Vector2.Lerp(foot.From, foot.To, Smooth(foot.Progress));
                foot.Pitch = Mathf.Lerp(foot.FromPitch, foot.ToPitch, Smooth(foot.Progress));
                foot.Lift = clearance * Mathf.Sin(Mathf.PI * foot.Progress) * Mathf.Sin(Mathf.PI * foot.Progress);
                if (!foot.Swinging) foot.Touch = 1;
            }

            if (!walking)
            {
                if (!feet[0].Swinging && !feet[1].Swinging) untilStep = 0;
                return;
            }
            if (untilStep > 0 || feet[0].Swinging || feet[1].Swinging || timeToStop < .055f)
            {
                stride += dt / stepSeconds;
                return;
            }

            var swinging = feet[nextFoot];
            swinging.From = swinging.Ground;
            swinging.To = DesiredFoot(position, nextFoot) + plantTravel * Mathf.Min(timeToStop, swingSeconds + stepSeconds * .42f);
            swinging.FromPitch = swinging.Pitch;
            swinging.ToPitch = PlantPitch(nextFoot, depth);
            swinging.Progress = 0;
            untilStep = stepSeconds;
            stride = nextFoot == 0 ? 1f : 2f;
            nextFoot = 1 - nextFoot;
        }

        Vector2 AnkleTarget(int index, Vector2 position)
        {
            Vector2 foot = (feet[index].Ground - position) / viewScale;
            return new Vector2(foot.x * side, foot.y + feet[index].Lift);
        }

        Vector2 ContactPoint(Arena.Actor actor)
        {
            if (actor.Target == null) return Rotate(new Vector2(30, 0), ProjectAim(actor, .48f, .78f));
            Vector2 aim = Field(actor.Aim);
            Vector2 target = Field(actor.Target.Position - actor.Position);
            target -= aim * (actor.Target.Radius * .78f);
            target.y += actor.Target.Radius * .70f;
            return FacingSpace(target) / viewScale;
        }

        void PoseMelee(Arena.Actor actor, float recovery, float wave)
        {
            bool heavy = card == 2;
            Vector2 shoulder = leadArm.Origin - waist;
            float chestDirection = LocalDirection(chest);
            Vector2 chestPoint = (Vector2)mirror.InverseTransformPoint(chest.position) * 100;
            Vector2 contact = ContactPoint(actor);
            Vector2 carry = heavy ? new Vector2(6.8f, -10.5f) : new Vector2(5.6f, -6.3f);
            Vector2 guard = heavy ? new Vector2(7.8f, 6.3f) : new Vector2(-.45f, 7.8f);
            float targetAngle = ProjectAim(actor, .48f, heavy ? .52f : .75f);
            Vector2 strike = Rotate(new Vector2(heavy ? 15.5f : 12.1f, heavy ? -2.7f : -1.15f), targetAngle * .36f);
            if (!heavy)
            {
                Vector2 swingReach = Rotate(contact - chestPoint, -chestDirection) - shoulder;
                strike = Vector2.Lerp(strike, swingReach.normalized * (leadArm.Reach * .98f), .82f);
            }
            Vector2 finish = heavy ? new Vector2(12.8f, -8.0f) : new Vector2(8.1f, -5.2f);
            carry.x += (heavy ? .4f : .85f) * wave * walkWeight;
            float wind = actor.AttackAge < 0 ? 0 : actor.AttackAge / actor.Spec.windup;
            float raise = Smooth((wind - .055f) / .52f);
            float swing = Smooth((wind - .65f) / .35f);
            float after = actor.AttackAge - actor.Spec.windup;
            float follow = Smooth((after - (heavy ? .038f : .043f)) / (heavy ? .145f : .133f));
            float settle = Smooth((recovery - (heavy ? .35f : .27f)) / (heavy ? .65f : .73f));
            Vector2 grip = Vector2.Lerp(carry, guard, raise);
            grip = Vector2.Lerp(grip, strike, swing);
            grip = Vector2.Lerp(Vector2.Lerp(grip, finish, follow), carry, settle) + shoulder;
            float carryAngle = heavy ? 33 : -60;
            float direction = Mathf.Lerp(carryAngle, heavy ? 135 : 170, raise);
            Vector2 strikePoint = chestPoint + Rotate(shoulder + Vector2.ClampMagnitude(strike, leadArm.Reach), chestDirection);
            float hitAngle = Mathf.Clamp(Angle(contact - strikePoint), -68, heavy ? 113 : 118);
            float lower = Mathf.Clamp(hitAngle - (heavy ? 85 : 92), heavy ? -75 : -86, -31);
            direction = Mathf.Lerp(direction, hitAngle, swing);
            direction = Mathf.Lerp(Mathf.Lerp(direction, lower, follow), carryAngle, settle);
            Vector2 farShoulder = new Vector2(4.7f, 11.2f);
            Vector2 farOffset = Vector2.zero;
            if (heavy)
            {
                farOffset = Rotate(Vector2.right * 10.4f, direction - chestDirection);
                // A shared solid handle constrains both hands throughout the swing.
                for (int pass = 0; pass < 3; pass++)
                {
                    grip = shoulder + Vector2.ClampMagnitude(grip - shoulder, leadArm.Reach);
                    Vector2 farHand = farShoulder + Vector2.ClampMagnitude(grip + farOffset - farShoulder, secondArm.Reach);
                    grip = farHand - farOffset;
                }
            }
            Vector2 held = leadArm.Solve(shoulder, grip);
            if (!heavy)
            {
                Vector2 bladeStart = chestPoint + Rotate(held, chestDirection);
                float sweep = swing * (1 - follow) * (1 - settle);
                direction = Mathf.LerpAngle(direction, Mathf.Clamp(Angle(contact - bladeStart), -73, 120), sweep);
            }
            weapon.localRotation = Rotation(direction - bladeAxis - LocalDirection(leadArm.Tip));
            if (heavy) secondArm.Solve(farShoulder, held + farOffset);
        }

        void PoseBow(Arena.Actor actor, float release)
        {
            Vector2 shoulder = leadArm.Origin - waist;
            float wind = actor.AttackAge >= 0 ? actor.AttackAge / actor.Spec.windup : 0;
            float after = actor.AttackAge - actor.Spec.windup;
            float raise = Smooth((wind - .065f) / .42f) * (1 - Smooth((after - .073f) / .177f));
            float draw = Smooth((wind - .30f) / .48f);
            bool loaded = actor.AttackAge >= 0 && !actor.Released;
            float tension = draw * (loaded ? 1 : actor.AttackAge < 0 ? 0 : 1 - Smooth(after / .034f));
            float aimAngle = ProjectAim(actor, .60f, .84f);
            Vector2 carry = new Vector2(5.35f, -5.0f);
            Vector2 aim = Rotate(new Vector2(10.6f, 4.4f), aimAngle * .31f);
            Vector2 opening = new Vector2(1.35f * raise, .5f * raise);
            leadArm.Solve(shoulder + opening, shoulder + opening + Vector2.Lerp(carry, aim, raise) - Vector2.right * (.55f * release));

            float bowAngle = Mathf.Lerp(-48, aimAngle, raise);
            weapon.localRotation = Rotation(bowAngle - LocalDirection(leadArm.Tip));
            bowTop.parent.localRotation = Rotation(11 * tension);
            bowBottom.parent.localRotation = Rotation(-11 * tension);
            Vector3 top = mirror.InverseTransformPoint(bowTop.position);
            Vector3 bottom = mirror.InverseTransformPoint(bowBottom.position);
            Vector2 axis = Rotate(Vector2.right, bowAngle);
            Vector2 midpoint = (top + bottom) * .5f;
            Vector2 cheek = secondArm.Origin - waist + new Vector2(3.1f, 2.1f);
            Vector2 cheekInMirror = mirror.InverseTransformPoint(chest.TransformPoint(Units(cheek)));
            Vector2 nock = Vector2.Lerp(midpoint, cheekInMirror, tension);
            Vector2 recoil = (Vector2)Units(axis * (2.7f * Smooth(after / .057f)));
            Vector2 wristPull = loaded ? nock : cheekInMirror - recoil;
            Vector2 rearRest = secondArm.Origin - waist + new Vector2(2.6f, -4.5f);
            Vector2 chestNock = (Vector2)chest.InverseTransformPoint(mirror.TransformPoint(wristPull)) * 100;
            float expose = Smooth((wind - .045f) / .235f) * (1 - Smooth((after - .065f) / .18f));
            Vector2 back = Vector2.Lerp(rearRest, chestNock, expose);
            secondArm.Solve(secondArm.Origin - waist, back);
            if (loaded) nock = Vector2.Lerp(nock, mirror.InverseTransformPoint(secondArm.Tip.position), Smooth((wind - .16f) / .16f));
            bowstring.SetPosition(0, top);
            bowstring.SetPosition(1, nock);
            bowstring.SetPosition(2, bottom);
            var stringColor = Color.Lerp(new Color(.59f, .46f, .29f, .69f),
                new Color(.89f, .75f, .54f, .94f), raise);
            bowstring.startColor = bowstring.endColor = stringColor;

            Vector2 shelf = (Vector2)mirror.InverseTransformPoint(weapon.position) + (Vector2)Units(Vector2.up * 1.15f);
            Vector2 arrowDirection = shelf - nock;
            if (arrowDirection.sqrMagnitude > .000001f) axis = Vector2.Lerp(axis, arrowDirection.normalized, .82f * raise).normalized;
            var tip = nock + (Vector2)Units(axis * 14.5f);
            ArrowTip = mirror.TransformPoint(tip);
            ArrowAngle = Angle(new Vector2(axis.x * side, axis.y));
            nocked.enabled = loaded && wind >= .26f;
            nocked.transform.localPosition = tip;
            nocked.transform.localRotation = Rotation(Angle(axis));
        }

        float LocalDirection(Transform bone) =>
            Angle(mirror.InverseTransformVector(bone.TransformVector(Vector3.right)));

        public void Show(bool visible, Color tint)
        {
            if (Root.activeSelf != visible) Root.SetActive(visible);
            if (lastTint == tint) return;
            lastTint = tint;
            foreach (var sprite in sprites) sprite.color = tint;
            if (nocked) nocked.color = tint;
        }

        public void DetachSprites()
        {
            foreach (var sprite in sprites) if (sprite) sprite.sprite = null;
            foreach (var shade in contactShadows) if (shade) shade.sprite = null;
            if (nocked) nocked.sprite = null;
        }
    }
}
