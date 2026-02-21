package com.resumebuilder.gemininano

import android.util.Log
import com.google.ai.client.generativeai.GenerativeModel
import com.google.ai.client.generativeai.java.GenerativeModelFutures
import com.google.ai.client.generativeai.type.Content
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.Executors

class GeminiNanoModule : Module() {
    private val TAG = "GeminiNanoModule"
    private var model: GenerativeModelFutures? = null
    private val executor = Executors.newSingleThreadExecutor()

    override fun definition() = ModuleDefinition {
        Name("GeminiNano")

        AsyncFunction("initialize") { promise: Promise ->
            try {
                // Initialize Gemini Nano model using device AICore
                // Note: This requires the device to support Gemini Nano and have it downloaded
                val gm = GenerativeModel(
                    "gemini-nano",
                    "YOUR_API_KEY" // Placeholder
                )

                model = GenerativeModelFutures.from(gm)
                promise.resolve("Gemini Nano initialized successfully")
                Log.d(TAG, "Gemini Nano initialized")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to initialize Gemini Nano", e)
                promise.reject("INIT_ERROR", "Failed to initialize: " + e.message, e)
            }
        }

        AsyncFunction("generateContent") { prompt: String, promise: Promise ->
            generateContent(prompt, promise)
        }

        AsyncFunction("analyzeResume") { resumeText: String, promise: Promise ->
            analyzeResume(resumeText, promise)
        }

        AsyncFunction("calculateATSScore") { resumeData: String, jobDescription: String, promise: Promise ->
            calculateATSScore(resumeData, jobDescription, promise)
        }
    }

    private fun generateContent(prompt: String, promise: Promise) {
        if (model == null) {
            promise.reject("NOT_INITIALIZED", "Model not initialized. Call initialize() first.", null)
            return
        }

        executor.execute {
            try {
                val content = Content.Builder()
                    .addText(prompt)
                    .build()

                val response = model!!.generateContent(content).get()
                val text = response.text
                promise.resolve(text)
            } catch (e: Exception) {
                Log.e(TAG, "Content generation failed", e)
                promise.reject("GENERATION_ERROR", "Failed to generate: " + e.message, e)
            }
        }
    }

    private fun analyzeResume(resumeText: String, promise: Promise) {
        val prompt = """
            Analyze this resume and extract structured data in JSON format:

            Resume:
            $resumeText

            Extract:
            {
              "personal_info": {"name": "", "email": "", "phone": "", "location": ""},
              "experiences": [{"title": "", "company": "", "description": ""}],
              "education": [{"degree": "", "institution": ""}],
              "skills": ["skill1", "skill2"]
            }

            Return ONLY the JSON object, no other text.
        """.trimIndent()

        generateContent(prompt, promise)
    }

    private fun calculateATSScore(resumeData: String, jobDescription: String, promise: Promise) {
        val prompt = """
            Analyze this resume against the job description and provide an ATS score (0-100).

            Resume Data:
            $resumeData

            Job Description:
            $jobDescription

            Provide response in JSON:
            {
              "ats_score": 85,
              "strengths": ["list"],
              "improvements": ["list"],
              "missing_keywords": ["list"]
            }
        """.trimIndent()

        generateContent(prompt, promise)
    }
}
