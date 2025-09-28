import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSnapshot } from 'valtio';

import state from '../store';
import { download } from '../assets';
import { downloadCanvasToImage, reader } from '../config/helpers';
import { EditorTabs, FilterTabs, DecalTypes, serverUrl } from '../config/constants';
import { fadeAnimation, slideAnimation } from '../config/motion';
import { AIPicker, ColorPicker, CustomButton, FilePicker, Tab } from '../components';

const Customizer = () => {
  const snap = useSnapshot(state);

  const [file, setFile] = useState('');
  const [prompt, setPrompt] = useState('');
  const [generatingImg, setGeneratingImg] = useState(false);
  const [activeEditorTab, setActiveEditorTab] = useState('');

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
    try {
      setGeneratingImg(true);
  
      // Endpoints to try: relative path first, fallback to localhost:5001
      const endpoints = [
        '/api/v1/dalle',
        serverUrl,
        'http://localhost:5001/api/v1/dalle',
      ].filter(Boolean);
  
      let lastError;
      for (const api of endpoints) {
        try {
          const response = await fetch(api, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt }),
          });
  
          const data = await response.json().catch(() => ({}));
  
          if (response.ok) {
            // ✅ NEW: Use imageUrl returned from backend
            const photo = data.imageUrl || data.photo;
            if (!photo) throw new Error('No image returned from AI service');
  
            let result;
            if (photo.startsWith("http") || photo.startsWith("data:")) {
            result = photo;
            } else {
           // backend returned raw base64, so add prefix once
            result = `data:image/png;base64,${photo}`;
            }

           // ✅ Debug to make sure result is valid
           console.log("🔎 AI Raw Response:", photo.substring(0, 50) + "...");
           console.log("🔎 Final Image URL:", result.substring(0, 50) + "...");

  
            handleDecals(type, result);
            lastError = undefined;
            break;
          } else {
            lastError = new Error(data?.error || data?.message || `Request failed: ${response.status}`);
          }
        } catch (e) {
          lastError = e;
        }
      }
  
      if (lastError) throw lastError;
    } catch (error) {
      alert(`AI request failed: ${error?.message || error}`);
    } finally {
      setGeneratingImg(false);
      setActiveEditorTab('');
    }
  };
  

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
              className={`px-3 py-2 rounded ${state.selectedModel === 'shirt' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-white'}`}
              onClick={() => applyModelToTopLevel('shirt')}
            >
              Shirt
            </button>
            <button
              className={`px-3 py-2 rounded ${state.selectedModel === 'hoodie' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-white'}`}
              onClick={() => applyModelToTopLevel('hoodie')}
            >
              Hoodie
            </button>
          </div>

          <div
            className="editortabs-container tabs"
            style={{ position: 'fixed', top: '112px', left: '12px', zIndex: 200 }}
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
        </>
      )}
    </AnimatePresence>
  );
};

export default Customizer;
