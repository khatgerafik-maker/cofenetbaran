const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
const toast = document.querySelector(".toast");
let toastTimeout;

document.querySelectorAll("img[data-fallback]").forEach((image) => {
  const useFallback = () => {
    image.src = image.dataset.fallback;
    image.removeAttribute("data-fallback");
  };
  image.addEventListener("error", useFallback, { once: true });
  const fallbackTimeout = window.setTimeout(() => {
    if (!image.complete || image.naturalWidth === 0) useFallback();
  }, 5000);
  image.addEventListener("load", () => window.clearTimeout(fallbackTimeout), { once: true });
});

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("open");
  }
});

document.querySelector(".copy-number").addEventListener("click", async (event) => {
  const number = event.currentTarget.dataset.copy;
  try {
    await navigator.clipboard.writeText(number);
    toast.textContent = "شماره ۰۹۱۵۷۷۳۱۲۰۰ کپی شد.";
  } catch {
    toast.textContent = "شماره تماس: ۰۹۱۵۷۷۳۱۲۰۰";
  }
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 3200);
});

const fileInput = document.querySelector("#customer-files");
const dropZone = document.querySelector("#drop-zone");
const selectedFiles = document.querySelector("#selected-files");
const requestForm = document.querySelector("#file-request-form");
const requestDescription = document.querySelector("#request-description");
let attachedFiles = [];

function renderSelectedFiles() {
  selectedFiles.replaceChildren();

  if (attachedFiles.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-files";
    emptyMessage.textContent = "هنوز فایلی انتخاب نشده است.";
    selectedFiles.append(emptyMessage);
    return;
  }

  attachedFiles.forEach((file, index) => {
    const item = document.createElement("div");
    item.className = "selected-file";

    if (file.type.startsWith("image/")) {
      const preview = document.createElement("img");
      preview.src = URL.createObjectURL(file);
      preview.alt = "";
      preview.className = "file-preview";
      preview.addEventListener("load", () => URL.revokeObjectURL(preview.src), { once: true });
      item.append(preview);
    } else {
      const fileIcon = document.createElement("span");
      fileIcon.className = "file-preview file-icon";
      fileIcon.textContent = file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "DOC";
      item.append(fileIcon);
    }

    const name = document.createElement("span");
    name.className = "file-name";
    name.textContent = file.name;

    const size = document.createElement("small");
    size.className = "file-size";
    size.textContent = file.size < 1024 * 1024
      ? `${Math.max(1, Math.round(file.size / 1024))} کیلوبایت`
      : `${(file.size / (1024 * 1024)).toFixed(1)} مگابایت`;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-file";
    removeButton.dataset.fileIndex = String(index);
    removeButton.setAttribute("aria-label", `حذف فایل ${file.name}`);
    removeButton.textContent = "×";

    item.append(name, size, removeButton);
    selectedFiles.append(item);
  });
}

function addFiles(files) {
  const incomingFiles = [...files];
  const duplicates = incomingFiles.filter((file) =>
    attachedFiles.some((existing) =>
      existing.name === file.name
      && existing.size === file.size
      && existing.lastModified === file.lastModified,
    ),
  );
  attachedFiles = [
    ...attachedFiles,
    ...incomingFiles.filter((file) => !duplicates.includes(file)),
  ];
  renderSelectedFiles();

  if (duplicates.length > 0) {
    toast.textContent = "فایل تکراری دوباره اضافه نشد.";
    toast.classList.add("visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 3200);
  }
}

fileInput.addEventListener("change", () => {
  addFiles(fileInput.files);
  fileInput.value = "";
});

selectedFiles.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-file-index]");
  if (!removeButton) return;
  attachedFiles.splice(Number(removeButton.dataset.fileIndex), 1);
  renderSelectedFiles();
});

for (const eventName of ["dragenter", "dragover"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragging");
  });
}

for (const eventName of ["dragleave", "drop"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragging");
  });
}

dropZone.addEventListener("drop", (event) => {
  if (event.dataTransfer?.files) addFiles(event.dataTransfer.files);
});

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const description = requestDescription.value.trim();
  const fileNames = attachedFiles.map((file) => file.name);
  const message = [
    "سلام، برای خدمات کافی‌نت باران درخواست دارم.",
    description ? `شرح درخواست: ${description}` : "",
    fileNames.length ? `فایل‌های پیوست‌شده: ${fileNames.join("، ")}` : "",
    "فایل‌ها را در همین پیام‌رسان ضمیمه می‌کنم.",
  ].filter(Boolean).join("\n");

  try {
    await navigator.clipboard.writeText(message);
    toast.textContent = "متن سفارش کپی شد؛ آن را در پیام‌رسان بچسبانید و فایل‌ها را همان‌جا ضمیمه کنید.";
  } catch {
    toast.textContent = "متن سفارش آماده است؛ با شماره ۰۹۱۵۷۷۳۱۲۰۰ تماس بگیرید و فایل‌ها را در پیام‌رسان ضمیمه کنید.";
  }

  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 5000);
});
