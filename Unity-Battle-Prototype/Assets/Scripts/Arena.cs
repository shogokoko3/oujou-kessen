using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;

namespace Oujou.Comparison
{
    [Serializable]
    public sealed class FighterSpec
    {
        public string key, name;
        public int tile, columns, height, walkFrames, attackFrames, perDirection;
        public float anchorX, anchorY, zoom, walkRate, windup, recovery;
        public float speed, hp, damage, range, cooldown, radius;
        public bool projectile;
    }

    [Serializable]
    public sealed class FighterCatalog
    {
        public FighterSpec[] characters;
    }

    public sealed class Arena
    {
        public const float Width = 400, Height = 700, Mid = 350;
        public const float Step = 1f / 60f;

        public sealed class Actor
        {
            public int Id, Team, Card;
            public FighterSpec Spec;
            public Vector2 Position, Direction = Vector2.UnitX, Aim = Vector2.UnitX;
            public float HP, Distance, Cooldown, AttackAge = -1, HitFlash;
            public float ApproachDistance = float.PositiveInfinity;
            public Vector2 HitDirection;
            public bool Walking, Core, Fort;
            public bool Alive => HP > 0;
            public float Radius => Fort ? (Core ? 22 : 17) : Spec.radius;
            public float MaxHP => Fort ? (Core ? 2112 : 1400) : Spec.hp;
            public float Range => Fort ? 113 : Spec.range;
            public Actor Target;
            public bool Released;
        }

        public sealed class Projectile
        {
            public Vector2 Position;
            public Vector2 Direction;
            public Actor Target;
            public float Damage;
            public int SourceId;
            public float ReleasedAt;
        }

        readonly FighterSpec[] deck;
        readonly List<Actor> actors = new List<Actor>();
        readonly List<Projectile> projectiles = new List<Projectile>();
        float nextEnemy = 1.2f, nextAlly = 0.25f;
        int allyWave, enemyWave, nextId;
        public float Elapsed { get; private set; }
        public int Winner { get; private set; } = -1;
        public bool AutoAllies { get; set; } = true;
        public IReadOnlyList<Actor> Actors => actors;
        public IReadOnlyList<Projectile> Projectiles => projectiles;
        public int Hits { get; private set; }

        public Arena(FighterSpec[] deck)
        {
            if (deck == null || deck.Length != 3) throw new ArgumentException("Three comparison cards are required.", nameof(deck));
            this.deck = deck;
            for (int team = 0; team <= 1; team++)
            {
                float side = team == 0 ? 1 : -1;
                AddFort(team, new Vector2(100, Mid + side * 232), false);
                AddFort(team, new Vector2(300, Mid + side * 232), false);
                AddFort(team, new Vector2(200, Mid + side * 293), true);
            }
        }

        void AddFort(int team, Vector2 position, bool core)
        {
            var actor = new Actor { Id = ++nextId, Team = team, Card = -1, Position = position, Fort = true, Core = core };
            actor.HP = actor.MaxHP;
            actors.Add(actor);
        }

        public bool CanDeploy(int team, int card, Vector2 p) =>
            team is 0 or 1 && card >= 0 && card < deck.Length && Winner < 0 &&
            p.X >= 19 && p.X <= Width - 19 && p.Y >= 22 && p.Y <= Height - 22 &&
            (team == 0 ? p.Y >= Mid + 28 : p.Y <= Mid - 28);

        public bool Deploy(int team, int card, Vector2 p)
        {
            if (!CanDeploy(team, card, p)) return false;
            var spec = deck[card];
            actors.Add(new Actor { Id = ++nextId, Team = team, Card = card, Spec = spec, HP = spec.hp, Position = p,
                Direction = team == 0 ? -Vector2.UnitY : Vector2.UnitY });
            return true;
        }

        public void Tick()
        {
            if (Winner >= 0) return;
            Elapsed += Step;
            if (AutoAllies && Elapsed >= nextAlly)
            {
                int index = allyWave++ % 3;
                Deploy(0, index, new Vector2(index == 0 ? 152 : index == 1 ? 66 : 332, 441 + index * 23));
                nextAlly = Elapsed + 4.0f;
            }
            if (Elapsed >= nextEnemy)
            {
                int index = enemyWave++ % 3;
                var threat = actors.Where(a => a.Alive && !a.Fort && a.Team == 0)
                    .OrderBy(a => Math.Abs(a.Position.Y - Mid)).FirstOrDefault();
                float lane = threat == null || threat.Position.X < Width / 2 ? 105 : 295;
                Deploy(1, index, new Vector2(lane + (index - 1) * 27, 262 - 15 * index));
                nextEnemy = Elapsed + 4.35f;
            }
            foreach (var actor in actors)
            {
                if (!actor.Alive) continue;
                actor.HitFlash = Math.Max(0, actor.HitFlash - Step);
                actor.Cooldown = Math.Max(0, actor.Cooldown - Step);
                actor.Walking = false;
                if (actor.AttackAge >= 0)
                {
                    Attack(actor);
                    continue;
                }

                var focus = FindTarget(actor);
                if (focus == null)
                {
                    actor.ApproachDistance = float.PositiveInfinity;
                    continue;
                }
                var toward = focus.Position - actor.Position;
                float distance = toward.Length() - Reach(actor, focus);
                actor.ApproachDistance = Math.Max(0, distance);
                if (distance <= 0)
                {
                    if (actor.Cooldown == 0)
                    {
                        actor.AttackAge = 0;
                        actor.Aim = Unit(toward, actor.Direction);
                        actor.Target = focus;
                        actor.Released = false;
                    }
                }
                else if (!actor.Fort) Walk(actor, Waypoint(actor, focus));
            }

            for (int i = projectiles.Count - 1; i >= 0; i--)
            {
                var projectile = projectiles[i];
                var delta = projectile.Target.Position - projectile.Position;
                if (!projectile.Target.Alive || delta.LengthSquared() <= (620 * Step) * (620 * Step))
                {
                    if (projectile.Target.Alive) Hit(projectile.Target, projectile.Damage, projectile.Direction);
                    projectiles.RemoveAt(i);
                    continue;
                }
                projectile.Direction = Unit(delta, projectile.Direction);
                projectile.Position += projectile.Direction * (620 * Step);
            }

            var finished = actors.FirstOrDefault(a => a.Core && !a.Alive);
            if (finished != null) Winner = 1 - finished.Team;
            actors.RemoveAll(a => !a.Alive && !a.Fort);
        }

        Actor FindTarget(Actor actor)
        {
            Actor nearest = null;
            float best = float.MaxValue;
            foreach (var candidate in actors)
            {
                if (!candidate.Alive || candidate.Team == actor.Team) continue;
                float distance = Vector2.Distance(actor.Position, candidate.Position);
                if (actor.Fort && (candidate.Fort || distance > Reach(actor, candidate))) continue;
                if (distance >= best) continue;
                if (candidate.Core && actors.Any(a => a.Alive && a.Fort && !a.Core && a.Team == candidate.Team)) continue;
                nearest = candidate;
                best = distance;
            }
            return nearest;
        }

        void Attack(Actor actor)
        {
            actor.AttackAge += Step;
            float windup = actor.Fort ? .16f : actor.Spec.windup;
            if (!actor.Released && actor.AttackAge >= windup)
            {
                var target = actor.Target;
                if (target != null && target.Alive && Vector2.Distance(actor.Position, target.Position) <= Reach(actor, target) + 8)
                {
                    float damage = actor.Fort ? 60 : actor.Spec.damage;
                    if (actor.Fort || actor.Spec.projectile)
                        projectiles.Add(new Projectile { Position = actor.Position + 7 * actor.Aim, Direction = actor.Aim, Target = target, Damage = damage, SourceId = actor.Id, ReleasedAt = Elapsed });
                    else Hit(target, damage, actor.Aim);
                }
                actor.Released = true;
                actor.Cooldown = actor.Fort ? .9f : actor.Spec.cooldown;
            }
            if (actor.AttackAge >= windup + (actor.Fort ? .12f : actor.Spec.recovery))
                actor.AttackAge = -1;
        }

        static float Reach(Actor actor, Actor target) => actor.Range + target.Radius + actor.Radius * .3f;

        void Hit(Actor target, float damage, Vector2 direction)
        {
            target.HP = Math.Max(0, target.HP - damage);
            target.HitFlash = .095f;
            target.HitDirection = direction;
            Hits++;
        }

        static Vector2 Waypoint(Actor actor, Actor target)
        {
            var position = actor.Position;
            bool inRiver = Math.Abs(position.Y - Mid) < 23;
            bool acrossRiver = (position.Y - Mid) * (target.Position.Y - Mid) < 0;
            if (!inRiver && !acrossRiver) return target.Position;
            float left = Math.Abs(position.X - 100) + .38f * Math.Abs(target.Position.X - 100);
            float right = Math.Abs(position.X - 300) + .38f * Math.Abs(target.Position.X - 300);
            float bridgeX = left <= right ? 100 : 300;
            float side = position.Y < Mid ? -1 : 1;
            if (Math.Abs(position.X - bridgeX) > 17 && !inRiver)
                return new Vector2(bridgeX, Mid + side * 24);
            return new Vector2(bridgeX, Mid + (target.Position.Y < Mid ? -24 : 24));
        }

        void Walk(Actor actor, Vector2 waypoint)
        {
            Vector2 delta = waypoint - actor.Position;
            float distance = Math.Min(delta.Length(), actor.Spec.speed * Step);
            if (distance < .01f) return;
            var direction = Unit(delta, actor.Direction);
            var next = actor.Position + direction * distance;
            if (Math.Abs(next.Y - Mid) < 21 && Math.Abs(next.X - 100) > 23 && Math.Abs(next.X - 300) > 23) return;
            actor.Position = next;
            actor.Direction = direction;
            actor.Walking = true;
            actor.Distance += distance;
        }

        static Vector2 Unit(Vector2 vector, Vector2 fallback) => vector.LengthSquared() > .0001f ? Vector2.Normalize(vector) : fallback;
    }
}
