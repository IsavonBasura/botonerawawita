let mediaRecorder;
let audioChunks = [];
let audios = [];
const savedSoundsKey = "savedSounds";

const grid = document.getElementById("grid");
const nameInput = document.getElementById("soundName");
const uploadFile = document.getElementById("uploadFile");

// Primer botón con sonido pregrabado
const holawawaUrl = "holawawa.ogg";
audios.push(holawawaUrl);
addButton(holawawaUrl, audios.length, "HolaWawa");

loadSavedSounds();

document.getElementById("uploadBtn").onclick = () => {
  const file = uploadFile.files[0];
  if (!file) {
    alert("Por favor, selecciona un archivo de audio");
    return;
  }
  
  const label = nameInput.value.trim() || file.name.replace(/\.[^/.]+$/, "");
  const reader = new FileReader();
  
  reader.onload = async (e) => {
    const dataUrl = e.target.result;
    audios.push(dataUrl);
    addButton(dataUrl, audios.length, label, true);
    saveRecordedSound(dataUrl, label);
    nameInput.value = "";
    uploadFile.value = "";
  };
  
  reader.readAsDataURL(file);
};

document.getElementById("recordBtn").onclick = async () => {

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  mediaRecorder = new MediaRecorder(stream);
  audioChunks = [];

  mediaRecorder.ondataavailable = e => {
    audioChunks.push(e.data);
  };

  mediaRecorder.onstop = async () => {
    const blob = new Blob(audioChunks, { type: "audio/webm" });
    const dataUrl = await blobToDataUrl(blob);
    const label = nameInput.value.trim() || `Grabación ${audios.length + 1}`;

    audios.push(dataUrl);
    addButton(dataUrl, audios.length, label, true);
    saveRecordedSound(dataUrl, label);
    nameInput.value = "";
  };

  mediaRecorder.start();
};

document.getElementById("stopBtn").onclick = () => {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
};

function addButton(url, index, label, isDeletable = false) {
  const btn = document.createElement("button");
  btn.className = "sound-btn";
  btn.innerText = "";

  btn.onclick = () => {
    const audio = new Audio(url);
    audio.play();
  };

  if (isDeletable) {
    const wrapper = document.createElement("div");
    wrapper.className = "sound-wrapper";
    
    const buttonContainer = document.createElement("div");
    buttonContainer.className = "button-with-delete";
    
    const container = document.createElement("div");
    container.className = "sound-container";
    container.setAttribute("data-url", url);
    
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerText = "✕";
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      deleteSound(url, wrapper, label);
    };

    container.appendChild(btn);
    container.appendChild(deleteBtn);
    buttonContainer.appendChild(container);
    
    const labelEl = document.createElement("div");
    labelEl.className = "sound-label";
    labelEl.innerText = label ? label : "Sonido " + index;
    
    wrapper.appendChild(buttonContainer);
    wrapper.appendChild(labelEl);
    grid.appendChild(wrapper);
  } else {
    const wrapper = document.createElement("div");
    wrapper.className = "sound-wrapper";
    
    const labelEl = document.createElement("div");
    labelEl.className = "sound-label";
    labelEl.innerText = label ? label : "Sonido " + index;
    
    wrapper.appendChild(btn);
    wrapper.appendChild(labelEl);
    grid.appendChild(wrapper);
  }
}

function loadSavedSounds() {
  const savedJson = localStorage.getItem(savedSoundsKey);
  if (!savedJson) return;

  try {
    const saved = JSON.parse(savedJson);
    if (!Array.isArray(saved)) return;

    saved.forEach(sound => {
      if (sound?.dataUrl) {
        audios.push(sound.dataUrl);
        addButton(sound.dataUrl, audios.length, sound.label || `Grabación ${audios.length}`, true);
      }
    });
  } catch (error) {
    console.error("Error cargando sonidos guardados:", error);
  }
}

function saveRecordedSound(dataUrl, label) {
  const saved = JSON.parse(localStorage.getItem(savedSoundsKey) || "[]");
  saved.push({ label, dataUrl });
  localStorage.setItem(savedSoundsKey, JSON.stringify(saved));
}

function blobToDataUrl(blob) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

function deleteSound(url, container, label) {
  const saved = JSON.parse(localStorage.getItem(savedSoundsKey) || "[]");
  const updated = saved.filter(sound => sound.dataUrl !== url);
  localStorage.setItem(savedSoundsKey, JSON.stringify(updated));
  container.remove();
  audios = audios.filter(audio => audio !== url);
}