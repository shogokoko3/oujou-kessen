using System;
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Oujou.Comparison
{
    public static class BuildCommands
    {
        const string ScenePath = "Assets/Scenes/Arena.unity";

        [InitializeOnLoadMethod]
        static void ScheduleScene()
        {
            EditorApplication.delayCall += EnsureScene;
        }

        static void EnsureScene()
        {
            if (File.Exists(ScenePath)) return;
            Directory.CreateDirectory("Assets/Scenes");
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
            if (!EditorSceneManager.SaveScene(scene, ScenePath))
                throw new InvalidOperationException("Could not create the comparison scene.");
            EditorSceneManager.CloseScene(scene, true);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
        }

        [MenuItem("王城決戦/比較用の盤面を開く")]
        public static void Open()
        {
            EnsureScene();
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())
                EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
        }

        [MenuItem("王城決戦/比較用Windows版を作成")]
        public static void Windows()
        {
            EnsureScene();
            BuildWindows(ScenePath, "Build/Windows/OujouKessenComparison.exe", "Oujou Kessen Comparison");
        }

        [MenuItem("王城決戦/Unity版のWindowsビルド")]
        public static void GameWindows()
        {
            GameSceneBuilder.Ensure();
            EditorBuildSettings.scenes = new[]
            {
                new EditorBuildSettingsScene(GameSceneBuilder.ScenePath, true),
            };
            BuildWindows(GameSceneBuilder.ScenePath, "Build/UnityEdition/OujouKessen.exe", "Oujou Kessen");
        }

        [MenuItem("王城決戦/スマホ試遊用Webビルド")]
        public static void MobileWeb()
        {
            GameSceneBuilder.Ensure();
            string target = Path.GetFullPath(Environment.GetEnvironmentVariable("OUJOU_WEB_OUTPUT") ?? "Build/MobileWeb");
            PlayerSettings.companyName = "Oujou Kessen";
            PlayerSettings.productName = "王城決戦";
            PlayerSettings.WebGL.template = "PROJECT:PhonePreview";
            PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip;
            PlayerSettings.WebGL.decompressionFallback = true;
            BuildReport report = BuildPipeline.BuildPlayer(new[] { GameSceneBuilder.ScenePath }, target,
                BuildTarget.WebGL, BuildOptions.None);
            if (report.summary.result != BuildResult.Succeeded)
                throw new InvalidOperationException("Unity Web build " + report.summary.result);
            Debug.Log("Mobile Web build created at " + target);
        }

        static void BuildWindows(string scene, string path, string product)
        {
            PlayerSettings.companyName = "Oujou Kessen";
            PlayerSettings.productName = product;
            PlayerSettings.fullScreenMode = FullScreenMode.Windowed;
            PlayerSettings.defaultScreenWidth = 390;
            PlayerSettings.defaultScreenHeight = 844;
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.Portrait;
            PlayerSettings.allowedAutorotateToPortrait = true;
            PlayerSettings.allowedAutorotateToPortraitUpsideDown = false;
            PlayerSettings.allowedAutorotateToLandscapeLeft = false;
            PlayerSettings.allowedAutorotateToLandscapeRight = false;
            PlayerSettings.SetScriptingBackend(UnityEditor.Build.NamedBuildTarget.Standalone, ScriptingImplementation.Mono2x);
            var target = Path.GetFullPath(path);
            Directory.CreateDirectory(Path.GetDirectoryName(target));
            BuildReport report = BuildPipeline.BuildPlayer(new[] { scene }, target,
                BuildTarget.StandaloneWindows64, BuildOptions.None);
            if (report.summary.result != BuildResult.Succeeded)
                throw new InvalidOperationException("Windows build " + report.summary.result);
            Debug.Log("Windows build created at " + target);
        }
    }
}
