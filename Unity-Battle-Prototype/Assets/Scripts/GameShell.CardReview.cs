#if !UNITY_WEBGL || UNITY_EDITOR
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;
using P = System.Numerics.Vector2;

namespace Oujou.Comparison
{
    public sealed partial class GameShell
    {
        const int AuditFrameStride = 5;
        const int AuditFrames = 25 * 60 / AuditFrameStride;

        IEnumerator ReviewCards(string directory, string selection)
        {
            if (SystemInfo.graphicsDeviceType == UnityEngine.Rendering.GraphicsDeviceType.Null)
            {
                Debug.LogError("Card review requires a graphics device.");
                Application.Quit(1);
                yield break;
            }
            Directory.CreateDirectory(directory);
            Application.targetFrameRate = -1;
            titleScreen.SetActive(false);
            battleWorld.SetActive(true);
            yield return null;

            var surface = new RenderTexture(320, 560, 24, RenderTextureFormat.ARGB32);
            var pixels = new Texture2D(surface.width, surface.height, TextureFormat.RGB24, false);
            IEnumerable<string> keys = library.cards.Select(card => card.key).Concat(library.lords.Select(leader => leader.key));
            if (!string.IsNullOrWhiteSpace(selection) && selection != "all") keys = keys.Where(selection.Split(',').Contains);
            var summary = new List<string> { "key,played,seconds,frames,movingEnemies,peakClash,focusedReleases,focusDamage,affected" };
            foreach (string key in keys)
            {
                var card = library.Card(key);
                var leader = library.Lord(key) ?? library.Lord(card.lord) ?? library.lords[0];
                var tank = library.Card(card?.key is "knight" or "ward" or "gust" || key == "inspire" ? "golem" : "knight");
                var flank = library.Card(card?.key == "goblin" ? "archer" : "goblin");
                var focus = card ?? library.Card(leader.card);
                var lineup = new[] { focus, tank, flank }
                    .Concat(library.cards.Where(other => !other.Dedicated && other != focus && other != tank && other != flank))
                    .Take(CardProfile.DeckSize + (focus.Dedicated ? 1 : 0)).ToList();
                if (!focus.Dedicated) lineup.Add(library.Card(leader.card));
                arena.BeginCardReview(library, profile, lineup.ToArray(), leader);
                yield return null;
                var match = arena.Match;
                string folder = Path.Combine(directory, key);
                Directory.CreateDirectory(folder);
                bool played = false, helperPlayed = false, flankPlayed = false;
                int focusFirst = 0, focusLast = 0, moves = 0, peak = 0, frame = 0, released = 0, affectedPeak = 0;
                float initial = -1, damage = 0;
                var oldHP = new Dictionary<int, float>();
                var actorLast = new Dictionary<int, P>();
                P point = new P(119, 419);
                bool spell = card == null || card.spell != null;
                SpellSpec spec = card == null ? leader.spell : card.spell;
                bool support = spell && (spec.heal > 0 || spec.haste > 0 || spec.ward > 0 || spec.shield > 0);
                using (var log = new StreamWriter(Path.Combine(folder, "trace.csv")))
                {
                    log.WriteLine("frame,t,key,mark,id,team,x,y,hp,maxHp,walk,attackAge,windup,recovery,released,target,air,water,stun,haste,ward,shield");
                    for (; frame < AuditFrames && match.Winner < 0; frame++)
                    {
                        float t = match.Elapsed;
                        if (spell && key != "judgement" && !helperPlayed && t >= (support ? .18f : 1.2f))
                            helperPlayed = match.Play(1, new P(114, support ? 424 : 453));
                        if (!played)
                        {
                            if (!spell && t >= 1.8f)
                                point = key switch
                                {
                                    "golem" => new P(296, 379),
                                    "rider" => new P(279, 394),
                                    "kraken" => selection == "kraken,rider" ? new P(154, 380) : new P(355, 385),
                                    "archer" => new P(288, 552),
                                    "watch" => new P(113, 386),
                                    _ => new P(127, 449)
                                };
                            else if (spell && t >= 8.1f)
                            {
                                var target = ChooseAuditTarget(match, support, spec.heal > 0);
                                if (target != null)
                                {
                                    point = target.Position;
                                    if (!support && target.Walking)
                                        point += target.Direction * Math.Min(64, target.Spec.speed * spec.delay * .72f);
                                }
                            }
                            bool eligible = !spell ? t >= 1.8f : t >= 8.1f &&
                                (ChooseAuditTarget(match, support, spec.heal > 0) != null || t > 15);
                            if (eligible && match.Play(card == null ? Arena.HandSize : 0, point))
                            {
                                played = true;
                                initial = t;
                                if (!spell)
                                {
                                    var deployed = match.Actors.Where(actor => actor.Team == 0 && !actor.Fort && actor.Spec.key == key).ToArray();
                                    focusFirst = deployed.Min(actor => actor.Id);
                                    focusLast = deployed.Max(actor => actor.Id);
                                }
                            }
                        }
                        if (played && !flankPlayed && t > Mathf.Max(6.2f, initial + 1.2f))
                            flankPlayed = match.Play(2, new P(!spell && point.X > 200 ? 264 : 85, key == "judgement" ? 380 : 423));
                        int allyCount = 0, enemyCount = 0, affected = 0;
                        bool focusAttacking = false;
                        arena.AdvanceCardReview(AuditFrameStride);
                        foreach (var actor in match.Actors)
                        {
                            bool highlighted = !spell && actor.Id >= focusFirst && actor.Id <= focusLast;
                            if (!actor.Fort && actor.Alive && P.Distance(actor.Position, spell ? point : FocusPoint(match, focusFirst, point)) < 163)
                            {
                                if (actor.Team == 0) allyCount++;
                                else enemyCount++;
                            }
                            if (actor.Team == 1 && !actor.Fort && actorLast.TryGetValue(actor.Id, out P previous) && P.Distance(previous, actor.Position) > .03f)
                                moves++;
                            actorLast[actor.Id] = actor.Position;
                            if (played && spell && P.Distance(actor.Position, point) <= spec.radius + 16)
                            {
                                if (oldHP.TryGetValue(actor.Id, out float before) && (actor.Team == 1 && actor.HP < before || support && actor.Team == 0 && actor.HP > before))
                                {
                                    damage += Mathf.Abs(before - actor.HP);
                                    affected++;
                                }
                                else if (actor.HasteUntil > match.Elapsed || actor.WardUntil > match.Elapsed || actor.StunnedUntil > match.Elapsed || actor.Shield > 0) affected++;
                            }
                            oldHP[actor.Id] = actor.HP;
                            string mark = highlighted ? "focus" : actor.Fort ? "fort" : "actor";
                            if (highlighted && actor.AttackAge >= 0) focusAttacking = true;
                            if (highlighted && actor.Released && actor.AttackAge >= actor.Spec.windup &&
                                actor.AttackAge - actor.Spec.windup < AuditFrameStride * Arena.Step)
                                released++;
                            WriteAuditActor(log, frame, match.Elapsed, actor, mark);
                        }
                        if (played && spell)
                        {
                            string mark = match.Casts.Any(cast => cast.Key == key && cast.Activated) ? "resolved" : "cast";
                            log.WriteLine(FormattableString.Invariant($"{frame},{match.Elapsed:F3},{key},{mark},-1,-1,{point.X:F2},{point.Y:F2},0,0,0,{initial:F3},0,0,0,0,0,0,0,0,0,0"));
                        }
                        if (allyCount > 0 && enemyCount > 0) peak = Math.Max(peak, allyCount + enemyCount);
                        affectedPeak = Math.Max(affectedPeak, affected);
                        if (frame % 3 == 0 || focusAttacking || played && t >= initial - .04f && t <= initial + (spell ? 4.8f : 9.6f))
                            File.WriteAllBytes(Path.Combine(folder, $"{frame:0000}.jpg"), arena.CaptureCardReview(surface, pixels));
                        yield return null;
                    }
                }
                summary.Add(FormattableString.Invariant($"{key},{played},{match.Elapsed:F3},{frame},{moves},{peak},{released},{damage:F2},{affectedPeak}"));
                File.WriteAllLines(Path.Combine(directory, "summary.csv"), summary);
            }
            surface.Release();
            Destroy(surface);
            Destroy(pixels);
            File.WriteAllText(Path.Combine(directory, "complete.txt"), "card-review");
            Application.Quit(0);
        }

        static Arena.Actor ChooseAuditTarget(Arena match, bool support, bool healed)
        {
            return match.Actors.Where(actor => actor.Alive && !actor.Fort && actor.Team == (support ? 0 : 1) &&
                    (!healed || actor.HP < actor.MaxHP - 10))
                .OrderBy(actor => support ? actor.HP / actor.MaxHP : Math.Abs(actor.Position.Y - Arena.Mid)).FirstOrDefault();
        }

        static P FocusPoint(Arena match, int focusId, P fallback)
        {
            foreach (var actor in match.Actors) if (actor.Id == focusId && actor.Alive) return actor.Position;
            return fallback;
        }

        static void WriteAuditActor(StreamWriter log, int frame, float time, Arena.Actor actor, string mark)
        {
            bool fort = actor.Fort;
            log.WriteLine(FormattableString.Invariant($"{frame},{time:F3},{(fort ? (actor.Core ? "core" : "fort") : actor.Spec.key)},{mark},{actor.Id},{actor.Team},{actor.Position.X:F2},{actor.Position.Y:F2},{actor.HP:F2},{actor.MaxHP:F2},{(actor.Walking ? 1 : 0)},{actor.AttackAge:F3},{(fort ? 0 : actor.Spec.windup):F3},{(fort ? 0 : actor.Spec.recovery):F3},{(actor.Released ? 1 : 0)},{actor.Target?.Id ?? 0},{(!fort && actor.Spec.air ? 1 : 0)},{(actor.Submerged ? 1 : 0)},{Math.Max(0, actor.StunnedUntil - time):F2},{(actor.HasteUntil > time ? actor.Haste : 0):F2},{(actor.WardUntil > time ? actor.Ward : 0):F2},{actor.Shield:F2}"));
        }
    }
}
#endif
