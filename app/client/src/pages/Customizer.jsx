import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSnapshot } from 'valtio';

import state from '../store';
import { download } from '../assets';
import { downloadCanvasToImage, reader } from '../config/helpers';
import { EditorTabs, FilterTabs, DecalTypes, serverUrl } from '../config/constants';
import { fadeAnimation, slideAnimation } from '../config/motion';
import { AIPicker, ColorPicker, CustomButton, FilePicker, Tab } from '../components';
import VirtualTryOnImg from '../canvas/VirtualTryOnImg';

const Customizer = () => {
  const snap = useSnapshot(state);

  const [file, setFile] = useState('');
  const [prompt, setPrompt] = useState('');
  const [generatingImg, setGeneratingImg] = useState(false);
  const [activeEditorTab, setActiveEditorTab] = useState('');
  const [generatedImageUrl, setGeneratedImageUrl] = useState('');

  // store filter tab state per model (shirt / hoodie)
  const [activeFilterTab, setActiveFilterTab] = useState({
    shirt: { logoShirt: true, stylishShirt: true },
    hoodie: { logoShirt: true, stylishShirt: true },
  });

  // when user switches model, copy nested model state into top-level so existing UI works
  const applyModelToTopLevel = (model) => {
    const m = state[model];
    if (!m) return;
    state.selectedModel = model;
    state.color = m.color;
    state.isLogoTexture = m.isLogoTexture;
    state.isFullTexture = m.isFullTexture;
    state.logoDecal = m.logoDecal;
    state.fullDecal = m.fullDecal;
  };

  // call once at mount to ensure top-level matches selectedModel
  useEffect(() => {
    applyModelToTopLevel(state.selectedModel || 'shirt');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep nested model color & toggles in sync when top-level changes (ColorPicker/file upload may update top-level)
  useEffect(() => {
    const model = state.selectedModel;
    if (!model) return;
    state[model].color = snap.color;
  }, [snap.color, snap.selectedModel]);

  useEffect(() => {
    const model = state.selectedModel;
    if (!model) return;
    state[model].isLogoTexture = snap.isLogoTexture;
  }, [snap.isLogoTexture, snap.selectedModel]);

  useEffect(() => {
    const model = state.selectedModel;
    if (!model) return;
    state[model].isFullTexture = snap.isFullTexture;
  }, [snap.isFullTexture, snap.selectedModel]);

  useEffect(() => {
    const model = state.selectedModel;
    if (!model) return;
    state[model].logoDecal = snap.logoDecal;
  }, [snap.logoDecal, snap.selectedModel]);

  useEffect(() => {
    const model = state.selectedModel;
    if (!model) return;
    state[model].fullDecal = snap.fullDecal;
  }, [snap.fullDecal, snap.selectedModel]);

  const handleActiveFilterTab = (tabName) => {
    const model = state.selectedModel;

    // toggle nested + top-level
    if (tabName === 'logoShirt') {
      const newVal = !activeFilterTab[model].logoShirt;
      state[model].isLogoTexture = newVal;
      state.isLogoTexture = newVal;
    } else if (tabName === 'stylishShirt') {
      const newVal = !activeFilterTab[model].stylishShirt;
      state[model].isFullTexture = newVal;
      state.isFullTexture = newVal;
    }

    setActiveFilterTab((prev) => ({
      ...prev,
      [model]: {
        ...prev[model],
        [tabName]: !prev[model][tabName],
      },
    }));
  };

  const handleDecals = (type, result) => {
    const decalType = DecalTypes[type]; // e.g. { stateProperty: 'logoDecal', filterTab: 'logo' }
    const model = state.selectedModel || 'shirt';

    // update nested and top-level so both the model and UI stay consistent
    state[model][decalType.stateProperty] = result;
    state[decalType.stateProperty] = result;

    // ensure corresponding filter is enabled in state (not just UI tab)
    if (type === 'logo') {
      state[model].isLogoTexture = true;
      state.isLogoTexture = true;
    }
    if (type === 'full') {
      state[model].isFullTexture = true;
      state.isFullTexture = true;
    }

    // ensure UI tab appears active
    setActiveFilterTab((prev) => ({
      ...prev,
      [model]: {
        ...prev[model],
        [decalType.filterTab]: true,
      },
    }));
  };

  const readFile = (type) => {
    reader(file).then((result) => {
      handleDecals(type, result);
      setActiveEditorTab('');
    });
  };

  const handleSubmit = async (type) => {
    if (!prompt) {
      alert('Please enter a prompt');
      return;
    }

    // Validate prompt: only letters, spaces, and hyphens allowed
    const promptRegex = /^[a-zA-Z\s\-]+$/;
    if (!promptRegex.test(prompt)) {
      alert('Prompt can only contain letters, spaces, and hyphens. No numbers or special characters allowed.');
      return;
    }

    try {
      setGeneratingImg(true);

      // If image already generated, use cached version
      if (generatedImageUrl) {
        handleDecals(type, generatedImageUrl);
        // Also apply to the other type (logo or full)
        const otherType = type === 'logo' ? 'full' : 'logo';
        handleDecals(otherType, generatedImageUrl);
        return;
      }
      
      const response = await fetch('/api/v1/dalle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || `Request failed: ${response.status}`);
      }

      if (!data || !data.result || !data.result.sample) {
        throw new Error('No image URL returned from API');
      }

      // Cache the image URL
      setGeneratedImageUrl(data.result.sample);

      // Apply to both logo and full
      handleDecals('logo', data.result.sample);
      handleDecals('full', data.result.sample);
    } catch (error) {
      alert(`AI request failed: ${error?.message || error}`);
    } finally {
      setGeneratingImg(false);
      setActiveEditorTab('');
    }
  };
  

  // (removed) mockup photo upload handler

  const generateTabContent = () => {
    switch (activeEditorTab) {
      case 'colorpicker':
        return <ColorPicker />;
      case 'filepicker':
        return <FilePicker file={file} setFile={setFile} readFile={readFile} />;
      case 'aipicker':
        return (
          <AIPicker
            prompt={prompt}
            setPrompt={setPrompt}
            generatingImg={generatingImg}
            handleSubmit={handleSubmit}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {!snap.intro && (
        <>
          <div className="absolute top-5 left-5 flex gap-2 z-20">
            <button
              className={`px-3 py-2 rounded ${state.selectedModel === 'shirt' ? 'bg-black text-white' : 'bg-gray-800 text-white'}`}
              onClick={() => applyModelToTopLevel('shirt')}
            >
              Design
            </button>
            <button
              className={`px-3 py-2 rounded ${state.tryOnMode ? 'bg-black text-white' : 'bg-gray-800 text-white'}`}
              onClick={() => state.tryOnMode = !state.tryOnMode}
            >
              {state.tryOnMode ? 'Exit Try-On' : 'Virtual Try-On'}
            </button>
            <button
              className={`px-3 py-2 rounded ${state.showVirtualTryOnImg ? 'bg-black text-white' : 'bg-gray-800 text-white'}`}
              onClick={() => state.showVirtualTryOnImg = !state.showVirtualTryOnImg}
            >
              {state.showVirtualTryOnImg ? 'Exit Try-On Img' : 'Try-On with Image'}
            </button>
            <button
              className={`px-3 py-2 rounded ${state.showImageToVideo ? 'bg-black text-white' : 'bg-gray-800 text-white'}`}
              onClick={() => state.showImageToVideo = !state.showImageToVideo}
            >
              {state.showImageToVideo ? 'Exit Image to Video' : 'Image to Video'}
            </button>
          </div>

          {!snap.showVirtualTryOnImg && !snap.showImageToVideo && (
            <div
              className="editortabs-container tabs"
              style={{ position: 'fixed', top: '200px', left: '12px', zIndex: 200 }}
            >
              {EditorTabs.map((tab) => (
                <Tab
                  key={tab.name}
                  tab={tab}
                  handleClick={() => setActiveEditorTab(prev => (prev !== tab.name ? tab.name : ''))}
                />
              ))}

              {generateTabContent()}
            </div>
          )}

          <motion.div className="absolute z-30 top-5 right-5" {...fadeAnimation}>
            <CustomButton
              type="filled"
              title="Go Back"
              handleClick={() => {
                setActiveEditorTab('');
                state.intro = true;
              }}
              customStyles="w-fit px-4 py-2.5 font-bold text-sm"
            />
          </motion.div>

          {!snap.tryOnMode && !snap.showVirtualTryOnImg && !snap.showImageToVideo && (
            <motion.div
              className="filtertabs-container"
              style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 16, zIndex: 200, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}
              {...slideAnimation('up')}
            >
              {FilterTabs.map((tab) => (
                <Tab
                  key={tab.name}
                  tab={tab}
                  isFilterTab
                  isActiveTab={activeFilterTab[state.selectedModel][tab.name]}
                  handleClick={() => handleActiveFilterTab(tab.name)}
                />
              ))}

              <button className="download-btn" style={{ zIndex: 130 }} onClick={downloadCanvasToImage}>
                <img src={download} alt="download_image" className="w-3/5 h-3/5 object-contain" />
              </button>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );
};

export default Customizer;
