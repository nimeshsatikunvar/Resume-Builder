package com.resumebuilder.gemininano;

import android.content.Context;
import android.util.Log;

import androidx.annotation.NonNull;

import com.google.ai.client.generativeai.GenerativeModel;
import com.google.ai.client.generativeai.java.GenerativeModelFutures;
import com.google.ai.client.generativeai.type.Content;
import com.google.ai.client.generativeai.type.GenerateContentResponse;

import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

import expo.modules.kotlin.Promise;
import expo.modules.kotlin.modules.Module;
import expo.modules.kotlin.modules.ModuleDefinition;

public class GeminiNanoModule extends Module {
    private static final String TAG = "GeminiNanoModule";
    private GenerativeModelFutures model;
    private final Executor executor = Executors.newSingleThreadExecutor();

    @NonNull
    @Override
    public ModuleDefinition definition() {
        return ModuleDefinition.create()
            .name("GeminiNano")
            .function("initialize", this::initialize)
            .function("generateContent", this::generateContent)
            .function("analyzeResume", this::analyzeResume)
            .function("calculateATSScore", this::calculateATSScore);
    }

    private void initialize(Promise promise) {
        try {
            // Initialize Gemini Nano model using device AICore
            GenerativeModel gm = new GenerativeModel(
                "gemini-nano",
                null // Uses device's built-in model
            );
            model = GenerativeModelFutures.from(gm);
            promise.resolve("Gemini Nano initialized successfully");
            Log.d(TAG, "Gemini Nano initialized");
        } catch (Exception e) {
            Log.e(TAG, "Failed to initialize Gemini Nano", e);
            promise.reject("INIT_ERROR", "Failed to initialize: " + e.getMessage(), e);
        }
    }

    private void generateContent(String prompt, Promise promise) {
        if (model == null) {
            promise.reject("NOT_INITIALIZED", "Model not initialized. Call initialize() first.", null);
            return;
        }

        executor.execute(() -> {
            try {
                Content content = new Content.Builder()
                    .addText(prompt)
                    .build();

                GenerateContentResponse response = model.generateContent(content).get();
                String text = response.getText();
                promise.resolve(text);
            } catch (Exception e) {
                Log.e(TAG, "Content generation failed", e);
                promise.reject("GENERATION_ERROR", "Failed to generate: " + e.getMessage(), e);
            }
        });
    }

    private void analyzeResume(String resumeText, Promise promise) {
        if (model == null) {
            promise.reject("NOT_INITIALIZED", "Model not initialized", null);
            return;
        }

        String prompt = "Analyze this resume and extract structured data in JSON format:\n\n" +
            "Resume:\n" + resumeText + "\n\n" +
            "Extract:\n" +
            "{\n" +
            "  \"personal_info\": {\"name\": \"\", \"email\": \"\", \"phone\": \"\", \"location\": \"\"},\n" +
            "  \"experiences\": [{\"title\": \"\", \"company\": \"\", \"description\": \"\"}],\n" +
            "  \"education\": [{\"degree\": \"\", \"institution\": \"\"}],\n" +
            "  \"skills\": [\"skill1\", \"skill2\"]\n" +
            "}\n\n" +
            "Return ONLY the JSON object, no other text.";

        generateContent(prompt, promise);
    }

    private void calculateATSScore(String resumeData, String jobDescription, Promise promise) {
        if (model == null) {
            promise.reject("NOT_INITIALIZED", "Model not initialized", null);
            return;
        }

        String prompt = "Analyze this resume against the job description and provide an ATS score (0-100).\n\n" +
            "Resume Data:\n" + resumeData + "\n\n" +
            "Job Description:\n" + jobDescription + "\n\n" +
            "Provide response in JSON:\n" +
            "{\n" +
            "  \"ats_score\": 85,\n" +
            "  \"strengths\": [\"list\"],\n" +
            "  \"improvements\": [\"list\"],\n" +
            "  \"missing_keywords\": [\"list\"]\n" +
            "}";

        generateContent(prompt, promise);
    }
}
