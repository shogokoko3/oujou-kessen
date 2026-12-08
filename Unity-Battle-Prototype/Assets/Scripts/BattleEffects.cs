using System;
using System.Collections.Generic;
using UnityEngine;
using P = System.Numerics.Vector2;

namespace Oujou.Comparison
{
    internal sealed class BattleEffects
    {
        enum Art { Meteor, Needle, Bolt, Storm, Crown, Firefield, Pillar, Poison, Wind, HealArrow, HealBloom, Ward,
            Banner, Ice, Guard, Wave, Veil, Cinders, Dust, Toxic, Ember, Glints, Rock, Lava }
        enum Film { Burst, Flame, Smoke, Toxic, Spectral, Vortex, Surge }
        readonly Sprite[] artwork = new Sprite[24], motion = new Sprite[56];
        readonly List<SpriteRenderer> pool = new List<SpriteRenderer>();
        readonly Transform root;
        readonly Sprite arrow, watchBolt, riderLance;
        int used;
        float now;

        public BattleEffects(Transform root, Sprite arrow)
        {
            this.root = root;
            this.arrow = arrow;
            ReadSheet("materials", artwork, 64);
            ReadSheet("material-motion", motion, 48);
            watchBolt = ReadSprite("watch-bolt");
            riderLance = ReadSprite("rider-lance");
        }

        static Sprite ReadSprite(string name)
        {
            var texture = Resources.Load<Texture2D>("Comparison/Deck/Effects/" + name);
            return Sprite.Create(texture, new Rect(0, 0, texture.width, texture.height), Vector2.one * .5f, 100);
        }

        static void ReadSheet(string name, Sprite[] frames, int size)
        {
            var texture = Resources.Load<Texture2D>("Comparison/Deck/Effects/" + name);
            for (int i = 0; i < frames.Length; i++)
            {
                var crop = new Rect(i % 8 * size, texture.height - (i / 8 + 1) * size, size, size);
                frames[i] = Sprite.Create(texture, crop, new Vector2(.5f, .5f), 100, 0, SpriteMeshType.FullRect);
            }
        }

        static Vector3 World(P p) => new Vector3(p.X / 100, (Arena.Height - p.Y) / 100, 0);
        static float Angle(P direction) => -Mathf.Atan2(direction.Y, direction.X) * Mathf.Rad2Deg;
        static float Ease(float p) => Mathf.SmoothStep(0, 1, Mathf.Clamp01(p));
        static float Bell(float p) => Mathf.Sin(Mathf.PI * Mathf.Clamp01(p));
        static P Side(P d) => new P(-d.Y, d.X);

        void Layer(Sprite sprite, P point, float width, float height, float alpha, int depth, float angle = 0, Color tint = default)
        {
            if (alpha <= .018f || width <= 0 || height <= 0) return;
            if (used == pool.Count)
            {
                var actor = new GameObject("対戦エフェクト").AddComponent<SpriteRenderer>();
                actor.transform.SetParent(root, false);
                pool.Add(actor);
            }
            var view = pool[used++];
            view.enabled = true;
            view.sprite = sprite;
            view.sortingOrder = depth;
            if (tint == default) tint = Color.white;
            tint.a *= Mathf.Clamp01(alpha);
            view.color = tint;
            view.transform.localScale = new Vector3(width / sprite.rect.width, height / sprite.rect.height, 1);
            view.transform.SetPositionAndRotation(World(point), Quaternion.Euler(0, 0, angle));
        }

        void Paint(Art art, P point, float width, float height, float alpha, int depth, float angle = 0, Color tint = default) =>
            Layer(artwork[(int)art], point, width, height, alpha, depth, angle, tint);

        void Animate(Film film, float phase, P point, float width, float height, float alpha, int depth, float angle = 0, Color tint = default)
        {
            int frame = Mathf.Min(7, (int)(Mathf.Clamp01(phase) * 8));
            Layer(motion[(int)film * 8 + frame], point, width, height, alpha, depth, angle, tint);
        }

        public void Draw(Arena match, Dictionary<int, Vector3> releaseTips)
        {
            now = match.Elapsed;
            used = 0;
            foreach (var actor in match.Actors) if (actor.Alive) ActorEffects(actor);
            foreach (var cast in match.Casts) CastEffects(cast);
            foreach (var shot in match.Projectiles) Projectile(shot, releaseTips);
            foreach (var hit in match.Impacts) Contact(hit);
            for (int i = used; i < pool.Count; i++) pool[i].enabled = false;
        }

        public void Hide()
        {
            foreach (var view in pool) if (view) view.enabled = false;
        }

        void ActorEffects(Arena.Actor actor)
        {
            P point = actor.Position;
            P aim = actor.Aim;
            int ground = 13 + (int)point.Y;
            int above = ground + 26;
            if (actor.Submerged)
            {
                float ripple = Mathf.Repeat(now * 1.5f + actor.Id * .13f, 1);
                Paint(Art.Wave, point - actor.Direction * (7 + 10 * ripple), 47 + 12 * ripple, 22, .55f, 11, Angle(actor.Direction));
            }
            if (actor.HasteUntil > now && !actor.Fort)
            {
                float flow = Mathf.Repeat(now * 2.4f + actor.Id * .21f, 1);
                P source = point - actor.Direction * (4 + 25 * flow);
                if (actor.HasteAttack)
                    Paint(Art.Glints, source, 26 + flow * 19, 16, Bell(flow) * .70f, 14, Angle(actor.Direction));
                else Paint(Art.Wind, source, 34 + flow * 24, 19, Bell(flow) * .65f, 14, Angle(actor.Direction));
            }
            if (actor.WardUntil > now)
                Paint(Art.Ward, point - new P(0, 12), 53 + actor.Radius, 47 + actor.Radius,
                    .43f + .17f * Mathf.Sin(now * 4 + actor.Id), above);
            if (actor.Shield > 0)
                Paint(Art.Guard, point - new P(0, 9), 55 + actor.Radius, 48 + actor.Radius, .64f, above);
            if (actor.StunnedUntil > now && actor.StunKind == "frost")
                Paint(Art.Ice, point + new P(0, 7), 40 + actor.Radius, 26 + actor.Radius, .70f, above);
            if (actor.StunnedUntil > now && actor.StunKind is "thunder" or "bigthunder" or "judgement")
            {
                float arc = .62f + .18f * Mathf.Sin(now * 31 + actor.Id);
                if (actor.StunKind == "thunder")
                    Paint(Art.Needle, point - new P(0, 7), 21, 20, arc, above, 66);
                else if (actor.StunKind == "bigthunder")
                    Paint(Art.Bolt, point - new P(0, 10), 19, 27, arc * .72f, above, -12);
                else Paint(Art.Glints, point - new P(0, 12), 30, 27, arc, above, 18, new Color(1, .78f, .36f));
            }
            if (!actor.Fort && actor.Knockback.LengthSquared() >= 8)
            {
                P heading = P.Normalize(actor.Knockback);
                if (actor.KnockbackKind == "tide") Paint(Art.Wave, point - heading * 8, 46, 25, .65f, above, Angle(heading));
                else Animate(Film.Smoke, Mathf.Repeat(now * 4, 1), point - heading * 5, 34, 22, .63f, 17);
            }
            if (actor.Fort || actor.AttackAge < 0 || actor.Released) return;
            float wind = Mathf.Clamp01(actor.AttackAge / actor.Spec.windup);
            if (actor.Spec.key == "dragon")
                Paint(Art.Ember, point + aim * 13 - new P(0, 18), 11 + 12 * wind, 15 + 10 * wind, wind * .96f, above, Angle(aim) - 90);
            else if (actor.Spec.key == "watch")
                Paint(Art.Glints, point + aim * 5 - new P(0, 14), 16 + 21 * wind, 16 + 16 * wind, wind * .83f, above);
            else if (actor.Spec.key == "goblin")
            {
                float step = Bell(wind);
                Paint(Art.Dust, point - aim * (7 + 9 * step), 27 + 12 * step, 17, step * .62f, 17, Angle(aim));
            }
            else if (actor.Spec.key is "golem" or "ironwall")
            {
                P baseOfFoot = point - aim * 5;
                Animate(Film.Smoke, wind * .54f, baseOfFoot, 38 + 10 * wind, 19 + 8 * wind, wind * .64f, 17);
            }
        }

        void Projectile(Arena.Projectile shot, Dictionary<int, Vector3> releaseTips)
        {
            P normal = shot.Direction;
            float total = Math.Max(8, P.Distance(shot.Origin, shot.Target.Position));
            float phase = Mathf.Clamp01(P.Distance(shot.Origin, shot.Position) / total);
            float angle = Angle(normal);
            switch (shot.Kind)
            {
                case "archer":
                    P point = shot.Position - new P(0, 5 + 23 * Bell(phase) + 11 * (1 - phase));
                    if (releaseTips.TryGetValue(shot.SourceId, out Vector3 tip))
                    {
                        P release = new P(tip.x * 100, Arena.Height - tip.y * 100);
                        point = P.Lerp(release + normal * ((now - shot.ReleasedAt) * 420), point, Ease(phase * 3));
                    }
                    float pitch = Angle(normal - new P(0, Mathf.Cos(phase * Mathf.PI) * 23 * Mathf.PI / total));
                    Layer(arrow, point, 25, 6, 1, 935, pitch);
                    break;
                case "dragon":
                    for (int i = 3; i >= 0; i--)
                    {
                        float trail = i * 9;
                        P plume = shot.Position - normal * trail - new P(0, 7 + 24 * (1 - phase)) +
                            Side(normal) * (i % 2 == 0 ? -i : i) * 2.2f;
                        Animate(Film.Flame, Mathf.Repeat(now * 4 + i * .14f, 1), plume,
                            33 + i * 7, 26 + i * 4, (1 - i * .14f) * .96f, 934, angle - 90);
                    }
                    break;
                case "watch":
                    P bolt = shot.Position - new P(0, 4 + 13 * (1 - phase));
                    Paint(Art.Glints, bolt - normal * 8, 22, 10, .79f, 934, angle);
                    Layer(watchBolt, bolt, 20, 14, 1, 935, angle, new Color(1, .86f, .57f));
                    break;
                default:
                    P ember = shot.Position - new P(0, 19 * (1 - phase) + 9 * Bell(phase));
                    Paint(Art.Ember, ember, 15, 15, .94f, 935, angle - 90);
                    break;
            }
        }

        void Contact(Arena.Impact hit)
        {
            P at = hit.Point;
            P d = hit.Heading;
            float angle = Angle(d);
            float age = now - hit.At;
            float p = Mathf.Clamp01(age / .49f);
            float flicker = 1 - Ease(p);
            switch (hit.Kind)
            {
                case "knight":
                    Paint(Art.Wind, at - d * 9 + Side(d) * Mathf.Lerp(-18, 20, Ease(p * 2.5f)),
                        64 - 13 * p, 27, flicker * .86f, 861, angle + 73 + 42 * p);
                    Animate(Film.Burst, p, at, 35 + 12 * p, 34, flicker * .85f, 863);
                    break;
                case "archer":
                    Paint(Art.Glints, at + d * (9 * p), 17 + 17 * p, 19, flicker, 867, angle);
                    Paint(Art.Dust, at + d * 12 * p, 31 + 10 * p, 20, Bell(p) * .47f, 862, angle);
                    break;
                case "goblin":
                    float nick = 1 - Ease(p * 1.8f);
                    Paint(Art.Needle, at - d * (9 - p * 29), 25 + 7 * p, 30 + 8 * p,
                        nick, 869, angle - 90, new Color(.76f, 1, .51f));
                    Paint(Art.Cinders, at + d * 12 * Ease(p), 33 + 12 * p, 23, nick * .94f,
                        870, angle, new Color(.84f, 1, .49f));
                    break;
                case "golem":
                    P brokenGround = at - d * 8 + new P(0, 7);
                    Paint(Art.Dust, brokenGround, 55 + 50 * p, 41 + 16 * p, (1 - p) * .91f, 855);
                    Debris(brokenGround, d, p, 7, Art.Rock, 51, new Color(.96f, .84f, .64f));
                    Paint(Art.Rock, brokenGround + Side(d) * (15 + 19 * p), 34, 34, (1 - p) * .94f, 867, -36 - 48 * p);
                    break;
                case "dragon":
                    Animate(Film.Flame, p, at - new P(0, 10 + 14 * p), 54 + 34 * p, 52 + 15 * p, (1 - p) * .91f, 861, angle - 90);
                    Debris(at, d, p, 5, Art.Ember, 39, Color.white);
                    break;
                case "rider":
                    for (int i = 0; i < 3; i++)
                    {
                        P path = P.Lerp(hit.Origin, at, .22f + i * .30f) + d * (19 * Ease(p));
                        Paint(Art.Dust, path + new P(0, 5), 41 + p * 21, 19 + i * 2, (1 - p) * .74f, 854, angle);
                    }
                    float extension = Ease(p * 2.4f);
                    P steel = at - d * (33 - 19 * extension) - new P(0, 6);
                    Layer(riderLance, steel, 61 + 6 * extension, 23, 1 - Ease(p * 1.78f), 867, angle);
                    Paint(Art.Glints, at + d * (9 + 22 * p), 37 + p * 16, 22, flicker * .80f, 868, angle);
                    break;
                case "kraken":
                    for (int i = -1; i <= 1; i += 2)
                        Paint(Art.Wave, at + Side(d) * (i * (9 + 28 * p)) - new P(0, 11 * Bell(p)), 48 + 9 * p, 31 + 25 * p,
                            (1 - p) * .82f, 863, angle + i * 46);
                    Animate(Film.Surge, p, at, 63, 48, flicker * .70f, 865, angle);
                    break;
                case "watch":
                    Paint(Art.Bolt, at - new P(0, 7), 27 + 10 * p, 33, flicker * .84f, 866, angle + 74);
                    Debris(at, d, p, 3, Art.Glints, 19, new Color(1, .89f, .54f));
                    break;
                case "ironwall":
                    Paint(Art.Cinders, at + d * (13 * Ease(p)), 43 + 33 * p, 43 - 12 * p, flicker, 866, angle);
                    Animate(Film.Burst, p, at, 62 + p * 9, 55, (1 - p) * .89f, 864);
                    Paint(Art.Dust, at + new P(0, 7), 66 + 25 * p, 23, Bell(p) * .62f, 17);
                    break;
                case "heal":
                    Paint(Art.HealBloom, at - new P(0, 10 + 9 * p), 38 + 25 * p, 43 + 18 * p, (1 - p) * .95f, 871);
                    break;
                default:
                    Paint(Art.Ember, at, 20 + 6 * p, 16, flicker * .75f, 863);
                    break;
            }
        }

        void Debris(P at, P d, float p, int pieces, Art art, float distance, Color tint)
        {
            for (int i = 0; i < pieces; i++)
            {
                float a = i * 2.399963f;
                P throwVector = new P(Mathf.Cos(a), Mathf.Sin(a) * .57f);
                P position = at + (throwVector + d * .32f) * distance * Ease(p) - new P(0, (8 + i * 3) * Bell(p));
                Paint(art, position, 16 - i + 6 * p, 14 - i, (1 - p) * .82f, 866, (a + p * 3) * Mathf.Rad2Deg, tint);
            }
        }

        void CastEffects(Arena.Cast cast)
        {
            P point = cast.Position;
            float age = now - cast.ResolveAt;
            if (age < 0)
            {
                float p = Mathf.Clamp01((now - cast.StartedAt) / Math.Max(.01f, cast.ResolveAt - cast.StartedAt));
                switch (cast.Key)
                {
                    case "fireball":
                        P arc = point + new P(-103 * (1 - p), -143 * (1 - p * p) - 16 * Bell(p));
                        Paint(Art.Meteor, arc, 49 + 16 * p, 61 + 18 * p, .93f, 900, -25);
                        Animate(Film.Flame, Mathf.Repeat(now * 5, 1), arc - new P(10, 18), 58, 54, .72f, 899, -34);
                        break;
                    case "bigthunder":
                        Paint(Art.Veil, point - new P(0, 111), 71 + 26 * p, 49 + 17 * p, Ease(p) * .88f, 905);
                        Paint(Art.Bolt, point - new P(0, 112 - p * 13), 36 + 21 * p, 35 + 20 * p, Ease(p) * .69f, 904);
                        Paint(Art.Veil, point + new P(0, 8), 46 + p * 45, 29, .48f + .28f * p, 19);
                        break;
                    case "judgement":
                        Paint(Art.Crown, point - new P(0, 99 + (1 - p) * 24), 91 + 83 * Ease(p), 68 + 37 * p,
                            Ease(p * 2) * .93f, 903);
                        for (int i = -1; i <= 1; i += 2)
                            Paint(Art.Glints, point + new P(i * (70 - 46 * p), -30 + 9 * Bell(p)), 40 + 19 * p, 47,
                                Bell(p) * .95f, 902, i * (47 + 30 * p));
                        break;
                    case "flamepillar":
                        Paint(Art.Lava, point + new P(0, 3), 44 + p * 67, 25 + p * 24, .37f + .47f * p, 19);
                        Animate(Film.Flame, p, point - new P(0, 20 * p), 31 + 27 * p, 17 + p * 48, .78f * p, 904);
                        break;
                }
                return;
            }
            switch (cast.Key)
            {
                case "thunder" when age < .38f:
                    float flash = Mathf.Clamp01(age / .38f);
                    Paint(Art.Needle, point + new P(-34 * (1 - flash), -14), 95 - 29 * flash, 67,
                        (1 - Ease(flash)) * .96f, 910, 67);
                    Paint(Art.Glints, point, 31 + 29 * flash, 23, (1 - flash) * .72f, 911, 32);
                    break;
                case "healarrow" when cast.HealTarget != null:
                    float travel = Mathf.Clamp01(1 - (cast.NextPulse - now) / .19f);
                    P destination = cast.HealTarget.Position - new P(0, 11);
                    P begin = P.Lerp(point - new P(23, 57), destination - new P(16, 45), .68f);
                    P flight = P.Lerp(begin, destination, travel) - new P(0, 21 * Bell(travel));
                    Paint(Art.HealArrow, flight, 62, 28, .98f, 926, Angle(destination - begin));
                    break;
                case "tide" when age < .49f:
                    for (int i = 0; i < 3; i++)
                    {
                        float a = .3f + i * 2.0944f;
                        float d = cast.Spell.radius * Ease(age / .49f) * .77f;
                        Paint(Art.Wave, point + new P(Mathf.Cos(a), Mathf.Sin(a)) * d, 76, 38,
                            (1 - age / .50f) * .73f, 19, -a * Mathf.Rad2Deg);
                    }
                    break;
            }
        }
    }
}
