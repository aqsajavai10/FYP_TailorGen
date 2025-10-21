import React, { useState, useRef } from "react";
import { useSnapshot } from "valtio";
import state from "../store";

const VirtualTryOnImg = () => {
  const snap = useSnapshot(state);
  const [modelImage, setModelImage] = useState(null);
  const [garmentImage, setGarmentImage] = useState(null);
  const [tryOnResult, setTryOnResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const modelFileInputRef = useRef(null);
  const garmentFileInputRef = useRef(null);

  // Handle model image upload
  const handleModelImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setModelImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Handle garment image upload
  const handleGarmentImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setGarmentImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Poll for result from Fashn AI API
  const pollForResult = async (jobId, maxAttempts = 60) => {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await fetch(`https://api.fashn.ai/v1/status/${jobId}`, {
          method: "GET",
          headers: {
            Authorization: "Bearer fa-mMCdcdwHekXx-GqZjUQJtz7rnDRcWPap1v1vr",
          },
        });

        if (!response.ok) {
          throw new Error(`Status check failed: ${response.statusText}`);
        }

        const data = await response.json();
        console.log(`Poll attempt ${attempt + 1}:`, data);

        // Check if job is complete
        if (data.status === "completed" || data.status === "success") {
          if (data.output) {
            return data.output;
          } else if (data.result) {
            return data.result;
          } else if (data.data) {
            return data.data;
          }
        }

        // Wait 2 seconds before next poll
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (err) {
        console.error("Poll error:", err);
        throw err;
      }
    }

    throw new Error("Try-on processing timed out");
  };

  // Call Fashn AI API
  const handleTryOn = async () => {
    if (!modelImage) {
      setError("Please upload a model image first");
      return;
    }

    if (!garmentImage) {
      setError("Please upload a garment image first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Call Fashn AI API to start the job
      const response = await fetch("https://api.fashn.ai/v1/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer fa-mMCdcdwHekXx-GqZjUQJtz7rnDRcWPap1v1vr",
        },
        body: JSON.stringify({
          model_name: "tryon-v1.6",
          inputs: {
            model_image: modelImage,
            garment_image: garmentImage,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Initial API Response:", data);

      if (!data.id) {
        throw new Error("No job ID returned from API");
      }

      // Poll for the result
      const resultImage = await pollForResult(data.id);
      setTryOnResult(resultImage);
    } catch (err) {
      setError(err.message || "Failed to process try-on");
      console.error("Try-on error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-gray-900 text-white p-6 overflow-auto flex flex-col">
      <div className="max-w-6xl mx-auto w-full flex-1 pt-20">
        <h1 className="text-3xl font-bold mb-6">Virtual Try-On with Your Image</h1>

        {/* Model Image Upload Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Step 1: Upload Model Image (Person)</h2>
          <div className="flex gap-4 items-center">
            <button
              onClick={() => modelFileInputRef.current?.click()}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
            >
              Choose Model Image
            </button>
            <input
              ref={modelFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleModelImageUpload}
              className="hidden"
            />
            {modelImage && <span className="text-green-400">✓ Model image uploaded</span>}
          </div>
        </div>

        {/* Model Image Preview */}
        {modelImage && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Model Image Preview</h2>
            <img
              src={modelImage}
              alt="Model"
              className="w-full max-h-96 object-contain rounded-lg"
            />
          </div>
        )}

        {/* Garment Image Upload Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Step 2: Upload Garment Image (Shirt/Cloth)</h2>
          <div className="flex gap-4 items-center">
            <button
              onClick={() => garmentFileInputRef.current?.click()}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
            >
              Choose Garment Image
            </button>
            <input
              ref={garmentFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleGarmentImageUpload}
              className="hidden"
            />
            {garmentImage && <span className="text-green-400">✓ Garment image uploaded</span>}
          </div>
        </div>

        {/* Garment Image Preview */}
        {garmentImage && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Garment Image Preview</h2>
            <img
              src={garmentImage}
              alt="Garment"
              className="w-full max-h-96 object-contain rounded-lg"
            />
          </div>
        )}

        {/* Try-On Button */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Step 3: Generate Try-On</h2>
          <button
            onClick={handleTryOn}
            disabled={!modelImage || !garmentImage || loading}
            className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition"
          >
            {loading ? "Processing... (This may take 30-60 seconds)" : "Generate Try-On"}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900 border border-red-600 rounded-lg p-4 mb-6">
            <p className="text-red-200">Error: {error}</p>
          </div>
        )}

        {/* Result Section */}
        {tryOnResult && (
          <div className="bg-gray-800 rounded-lg p-8 mb-6 border-2 border-green-500">
            <h2 className="text-2xl font-bold mb-6 text-green-400">✓ Try-On Result Generated!</h2>
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1">
                <img
                  src={tryOnResult}
                  alt="Try-On Result"
                  className="w-full h-auto object-contain rounded-lg shadow-lg"
                />
              </div>
              <div className="flex flex-col justify-center gap-4">
                <button
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = tryOnResult;
                    link.download = "tryon-result.jpg";
                    link.click();
                  }}
                  className="px-8 py-4 bg-purple-600 hover:bg-purple-700 rounded-lg font-bold text-lg transition"
                >
                  📥 Download Result
                </button>
                <button
                  onClick={() => {
                    setTryOnResult(null);
                    setModelImage(null);
                    setGarmentImage(null);
                  }}
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-lg transition"
                >
                  🔄 Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-gray-800 rounded-lg p-6 text-center">
            <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-600 border-t-blue-600 rounded-full mb-4"></div>
            <p className="text-gray-300">Processing your try-on...</p>
            <p className="text-sm text-gray-400 mt-2">This may take 30-60 seconds</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VirtualTryOnImg;
