import React, { useState, useRef } from "react";
import { useSnapshot } from "valtio";
import state from "../store";

const ImageToVideo = () => {
  const snap = useSnapshot(state);
  const [selectedImage, setSelectedImage] = useState(null);
  const [videoResult, setVideoResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [duration, setDuration] = useState(5);
  const [resolution, setResolution] = useState("1080p");
  const imageFileInputRef = useRef(null);

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Poll for result from Fashn AI API
  const pollForResult = async (jobId, maxAttempts = 120) => {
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

    throw new Error("Video generation timed out");
  };

  // Call Fashn AI API to generate video
  const handleGenerateVideo = async () => {
    if (!selectedImage) {
      setError("Please upload an image first");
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
          model_name: "image-to-video",
          inputs: {
            image: selectedImage,
            duration: parseInt(duration),
            resolution: resolution,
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
      const resultVideo = await pollForResult(data.id);
      setVideoResult(resultVideo);
    } catch (err) {
      setError(err.message || "Failed to generate video");
      console.error("Video generation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-gray-900 text-white p-6 overflow-auto flex flex-col">
      <div className="max-w-6xl mx-auto w-full flex-1 pt-20">
        <h1 className="text-3xl font-bold mb-6">Image to Video Generator</h1>

        {/* Image Upload Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Step 1: Upload Your Image</h2>
          <div className="flex gap-4 items-center">
            <button
              onClick={() => imageFileInputRef.current?.click()}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
            >
              Choose Image
            </button>
            <input
              ref={imageFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            {selectedImage && <span className="text-green-400">✓ Image uploaded</span>}
          </div>
        </div>

        {/* Image Preview */}
        {selectedImage && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Image Preview</h2>
            <img
              src={selectedImage}
              alt="Selected"
              className="w-full max-h-96 object-contain rounded-lg"
            />
          </div>
        )}

        {/* Settings Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Step 2: Configure Video Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Duration */}
            <div>
              <label className="block text-sm font-medium mb-2">Duration (seconds)</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
              >
                <option value="3">3 seconds</option>
                <option value="5">5 seconds</option>
                <option value="10">10 seconds</option>
                <option value="15">15 seconds</option>
              </select>
            </div>

            {/* Resolution */}
            <div>
              <label className="block text-sm font-medium mb-2">Resolution</label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
              >
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
                <option value="1440p">1440p</option>
              </select>
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Step 3: Generate Video</h2>
          <button
            onClick={handleGenerateVideo}
            disabled={!selectedImage || loading}
            className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition"
          >
            {loading ? "Generating Video... (This may take 2-5 minutes)" : "Generate Video"}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900 border border-red-600 rounded-lg p-4 mb-6">
            <p className="text-red-200">Error: {error}</p>
          </div>
        )}

        {/* Result Section */}
        {videoResult && (
          <div className="bg-gray-800 rounded-lg p-8 mb-6 border-2 border-green-500">
            <h2 className="text-2xl font-bold mb-6 text-green-400">✓ Video Generated Successfully!</h2>
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1">
                {videoResult.includes(".mp4") || videoResult.includes("video") ? (
                  <video
                    src={videoResult}
                    controls
                    className="w-full h-auto rounded-lg shadow-lg"
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <img
                    src={videoResult}
                    alt="Video Result"
                    className="w-full h-auto object-contain rounded-lg shadow-lg"
                  />
                )}
              </div>
              <div className="flex flex-col justify-center gap-4">
                <button
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = videoResult;
                    link.download = "generated-video.mp4";
                    link.click();
                  }}
                  className="px-8 py-4 bg-purple-600 hover:bg-purple-700 rounded-lg font-bold text-lg transition"
                >
                  📥 Download Video
                </button>
                <button
                  onClick={() => {
                    setVideoResult(null);
                    setSelectedImage(null);
                  }}
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-lg transition"
                >
                  🔄 Generate Another
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-gray-800 rounded-lg p-6 text-center">
            <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-600 border-t-green-600 rounded-full mb-4"></div>
            <p className="text-gray-300">Generating your video...</p>
            <p className="text-sm text-gray-400 mt-2">This may take 2-5 minutes depending on duration and resolution</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageToVideo;
