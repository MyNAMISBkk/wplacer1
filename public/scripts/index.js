// elements
const $ = (id) => document.getElementById(id);
const main = $('main');
const openManageUsers = $('openManageUsers');
const openAddTemplate = $('openAddTemplate');
const openManageTemplates = $('openManageTemplates');
const openSettings = $('openSettings');
const userForm = $('userForm');
const scookie = $('scookie');
const jcookie = $('jcookie');
const submitUser = $('submitUser');
const manageUsers = $('manageUsers');
const userList = $('userList');
const checkUserStatus = $('checkUserStatus');
const addTemplate = $('addTemplate');
const convert = $('convert');
const details = $('details');
const size = $('size');
const ink = $('ink');
const templateCanvas = $('templateCanvas');

// Preview & overlay template
const previewCanvas = $('previewCanvas');
const previewCanvasButton = $('previewCanvasButton');
const previewBorder = $('previewBorder');
const usePaidColors = $('usePaidColors');

const templateForm = $('templateForm');
const templateFormTitle = $('templateFormTitle');
const convertInput = $('convertInput');
const templateName = $('templateName');
const tx = $('tx');
const ty = $('ty');
const px = $('px');
const py = $('py');
const userSelectList = $('userSelectList');
const selectAllUsers = $('selectAllUsers');
const unselectAllUsers = $('unselectAllUsers');
const canBuyMaxCharges = $('canBuyMaxCharges');
const canBuyCharges = $('canBuyCharges');
const autoBuyNeededColors = $('autoBuyNeededColors');
const antiGriefMode = $('antiGriefMode');
const paintTransparent = $('paintTransparent');
const submitTemplate = $('submitTemplate');
const manageTemplates = $('manageTemplates');
const templateList = $('templateList');
const startAll = $('startAll');
const stopAll = $('stopAll');
const settings = $('settings');
const turnstileNotifications = $('turnstileNotifications');
const accountCooldown = $('accountCooldown');
const purchaseCooldown = $('purchaseCooldown');
const accountCheckCooldown = $('accountCheckCooldown');
const dropletReserve = $('dropletReserve');
const antiGriefStandby = $('antiGriefStandby');
const chargeThreshold = $('chargeThreshold');
const chargeThresholdContainer = $('chargeThresholdContainer');
const totalCharges = $('totalCharges');
const totalMaxCharges = $('totalMaxCharges');
const messageBoxOverlay = $('messageBoxOverlay');
const alwaysDrawOnCharge = $('alwaysDrawOnCharge');
const maxPixelsPerPass = $('maxPixelsPerPass');
const messageBoxTitle = $('messageBoxTitle');
const messageBoxContent = $('messageBoxContent');
const messageBoxConfirm = $('messageBoxConfirm');
const messageBoxCancel = $('messageBoxCancel');
const manageUsersTitle = $('manageUsersTitle');
const previewSpeed = $('previewSpeed');
const previewSpeedLabel = $('previewSpeedLabel');
const showLatestInfo = $('showLatestInfo');
const buyMaxUpgradesAll = $('buyMaxUpgradesAll');

let pendingUserSelection = null;

const LAST_STATUS_KEY = 'wplacer_latest_user_status';
let LAST_USER_STATUS = {};
try {
    LAST_USER_STATUS = JSON.parse(localStorage.getItem(LAST_STATUS_KEY) || '{}') || {};
} catch (_) {
    LAST_USER_STATUS = {};
}
const saveLastStatus = () => {
    try {
        localStorage.setItem(LAST_STATUS_KEY, JSON.stringify(LAST_USER_STATUS));
    } catch (_) {}
};

const seedCountHidden = $('seedCount');
let templateUpdateInterval = null;
let confirmCallback = null;

const showMessage = (title, content) => {
    messageBoxTitle.textContent = title;
    messageBoxContent.innerHTML = String(content);
    messageBoxCancel.classList.add('hidden');
    messageBoxConfirm.textContent = 'OK';
    messageBoxOverlay.classList.remove('hidden');
    confirmCallback = null;
};

const showMessageBig = (title, content) => {
    const messageBoxOverlayBig = document.getElementById('messageBoxOverlayBig');
    const messageBoxTitleBig = document.getElementById('messageBoxTitleBig');
    const messageBoxContentBig = document.getElementById('messageBoxContentBig');
    const messageBoxCancelBig = document.getElementById('messageBoxCancelBig');
    const messageBoxConfirmBig = document.getElementById('messageBoxConfirmBig');
    messageBoxTitleBig.textContent = title;
    messageBoxContentBig.innerHTML = String(content);
    messageBoxCancelBig.classList.add('hidden');
    messageBoxConfirmBig.textContent = 'OK';
    messageBoxOverlayBig.classList.remove('hidden');
    confirmCallback = null;
    messageBoxConfirmBig.addEventListener('click', () => {
        if (confirmCallback) confirmCallback();
        messageBoxOverlayBig.classList.add('hidden');
    });
    messageBoxCancelBig.addEventListener('click', () => messageBoxOverlayBig.classList.add('hidden'));
};

const showConfirmation = (title, content, onConfirm) => {
    messageBoxTitle.textContent = title;
    messageBoxContent.innerHTML = String(content);
    messageBoxCancel.classList.remove('hidden');
    messageBoxConfirm.textContent = 'Confirm';
    messageBoxOverlay.classList.remove('hidden');
    confirmCallback = onConfirm;
};

messageBoxConfirm.addEventListener('click', () => {
    if (confirmCallback) confirmCallback();
    messageBoxOverlay.classList.add('hidden');
});
messageBoxCancel.addEventListener('click', () => messageBoxOverlay.classList.add('hidden'));

const DISCLAIMER_KEY = 'wplacer_disclaimer_ack_v1';
function showDisclaimerIfNeeded() {
    try {
        if (localStorage.getItem(DISCLAIMER_KEY) === '1') return;
    } catch (_) {}
    const content = `<div style="text-align:left; max-height:80vh; overflow:auto; line-height:1.45">
        <p><b>Important notice</b></p>
        <p>This software is provided <b>for educational and research purposes only</b>. Use it responsibly and in full compliance with the rules of the target website/platform.</p>
      </div>`;
    showConfirmation('Disclaimer', content, () => {
        try {
            localStorage.setItem(DISCLAIMER_KEY, '1');
        } catch (_) {}
    });
}
document.addEventListener('DOMContentLoaded', showDisclaimerIfNeeded);

function escapeHtml(s) {
    return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
}
function renderMarkdown(md) {
    const lines = String(md || '').split(/\r?\n/);
    let html = '',
        inList = false;
    const flush = () => {
        if (inList) {
            html += '</ul>';
            inList = false;
        }
    };
    for (const raw of lines) {
        const line = raw.trimEnd();
        if (!line.trim()) {
            flush();
            continue;
        }
        if (line.startsWith('### ')) {
            flush();
            html += `<h3>${escapeHtml(line.slice(4))}</h3>`;
            continue;
        }
        if (line.startsWith('## ')) {
            flush();
            html += `<h2>${escapeHtml(line.slice(3))}</h2>`;
            continue;
        }
        if (line.startsWith('# ')) {
            flush();
            html += `<h1>${escapeHtml(line.slice(2))}</h1>`;
            continue;
        }
        if (line.startsWith('- ')) {
            if (!inList) {
                html += '<ul>';
                inList = true;
            }
            html += `<li>${escapeHtml(line.slice(2))}</li>`;
            continue;
        }
        flush();
        html += `<p>${escapeHtml(line)}</p>`;
    }
    flush();
    return html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
}
async function checkVersionAndWarn() {
    try {
        const { data } = await axios.get('/version');
        if (data?.outdated) {
            let changelog = '';
            try {
                const ch = await axios.get('/changelog');
                const content = (ch.data?.remote || '').trim() || (ch.data?.local || '').trim();
                if (content) {
                    const mdHtml = renderMarkdown(content);
                    changelog = `<div style="max-height:40vh; overflow:auto; border:1px solid var(--border); padding:8px; border-radius:6px; background: rgba(255,255,255,.04); text-align: left;">${mdHtml}</div>`;
                }
            } catch (_) {}
            const html = `A new version is available.<br><br><b>Current:</b> ${data.local}<br><b>Latest:</b> ${data.latest}<br><br>${changelog}<div style="margin-top:8px">Please update from <a href="https://github.com/lllexxa/wplacer" target="_blank" rel="noreferrer noopener">GitHub</a>.</div>`;
            showMessageBig('Update available', html);
        }
    } catch (_) {}
}
document.addEventListener('DOMContentLoaded', checkVersionAndWarn);

previewSpeed?.addEventListener('input', (e) => {
    const v = parseFloat(e.target.value) || 1;
    localStorage.setItem('wplacer_preview_speed', v);
    if (previewSpeedLabel) previewSpeedLabel.textContent = `${v}×`;
    if (typeof MODE_PREVIEW !== 'undefined' && MODE_PREVIEW.setSpeed) {
        MODE_PREVIEW.setSpeed(v);
    }
});

const handleError = (error) => {
    console.error(error);
    let message = 'An unknown error occurred. Check the console for details.';
    if (error.code === 'ERR_NETWORK') {
        message = 'Could not connect to the server. Please ensure the bot is running and accessible.';
    } else if (error.response && error.response.data && error.response.data.error) {
        const errMsg = error.response.data.error;
        if (errMsg.includes('(1015)'))
            message = 'You are being rate-limited by the server. Please wait a moment before trying again.';
        else if (errMsg.includes('(500)')) message = 'Authentication failed. Cookie may be expired/invalid.';
        else if (errMsg.includes('(502)')) message = 'The server reported a Bad Gateway (502). Try again shortly.';
        else message = errMsg;
    }
    showMessage('Error', message);
};

const loadUsers = async (f) => {
    try {
        const users = await axios.get('/users');
        if (f) f(users.data);
    } catch (error) {
        handleError(error);
    }
};
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const response = await axios.post('/user', { cookies: { s: scookie.value, j: jcookie.value } });
        if (response.status === 200) {
            showMessage('Success', `Logged in as ${response.data.name} (#${response.data.id})!`);
            userForm.reset();
            openManageUsers.click();
        }
    } catch (error) {
        handleError(error);
    }
});

const basic_colors = {
    '0,0,0': 1,
    '60,60,60': 2,
    '120,120,120': 3,
    '210,210,210': 4,
    '255,255,255': 5,
    '96,0,24': 6,
    '237,28,36': 7,
    '255,127,39': 8,
    '246,170,9': 9,
    '249,221,59': 10,
    '255,250,188': 11,
    '14,185,104': 12,
    '19,230,123': 13,
    '135,255,94': 14,
    '12,129,110': 15,
    '16,174,166': 16,
    '19,225,190': 17,
    '40,80,158': 18,
    '64,147,228': 19,
    '96,247,242': 20,
    '107,80,246': 21,
    '153,177,251': 22,
    '120,12,153': 23,
    '170,56,185': 24,
    '224,159,249': 25,
    '203,0,122': 26,
    '236,31,128': 27,
    '243,141,169': 28,
    '104,70,52': 29,
    '149,104,42': 30,
    '248,178,119': 31,
};
const premium_colors = {
    '170,170,170': 32,
    '165,14,30': 33,
    '250,128,114': 34,
    '228,92,26': 35,
    '214,181,148': 36,
    '156,132,49': 37,
    '197,173,49': 38,
    '232,212,95': 39,
    '74,107,58': 40,
    '90,148,74': 41,
    '132,197,115': 42,
    '15,121,159': 43,
    '187,250,242': 44,
    '125,199,255': 45,
    '77,49,184': 46,
    '74,66,132': 47,
    '122,113,196': 48,
    '181,174,241': 49,
    '219,164,99': 50,
    '209,128,81': 51,
    '255,197,165': 52,
    '155,82,73': 53,
    '209,128,120': 54,
    '250,182,164': 55,
    '123,99,82': 56,
    '156,132,107': 57,
    '51,57,65': 58,
    '109,117,141': 59,
    '179,185,209': 60,
    '109,100,63': 61,
    '148,140,107': 62,
    '205,197,158': 63,
};
const colors = { ...basic_colors, ...premium_colors };
const colorById = (id) => Object.keys(colors).find((key) => colors[key] === id);
const closest = (color) => {
    const [tr, tg, tb] = color.split(',').map(Number);
    return basic_colors[
        Object.keys(basic_colors).reduce((closest, current) => {
            const [cr, cg, cb] = current.split(',').map(Number);
            const [clR, clG, clB] = closest.split(',').map(Number);
            return Math.sqrt((tr - cr) ** 2 + (tg - cg) ** 2 + (tb - cb) ** 2) <
                Math.sqrt((tr - clR) ** 2 + (tg - clG) ** 2 + (tb - clB) ** 2)
                ? current
                : closest;
        })
    ];
};

const drawTemplate = (template, canvas) => {
    canvas.width = template.width;
    canvas.height = template.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, template.width, template.height);
    const imageData = new ImageData(template.width, template.height);
    for (let x = 0; x < template.width; x++) {
        for (let y = 0; y < template.height; y++) {
            const color = template.data[x][y];
            if (color === 0) continue;
            const i = (y * template.width + x) * 4;
            if (color === -1) {
                imageData.data[i] = 158;
                imageData.data[i + 1] = 189;
                imageData.data[i + 2] = 255;
                imageData.data[i + 3] = 255;
                continue;
            }
            const [r, g, b] = colorById(color).split(',').map(Number);
            imageData.data[i] = r;
            imageData.data[i + 1] = g;
            imageData.data[i + 2] = b;
            imageData.data[i + 3] = 255;
        }
    }
    ctx.putImageData(imageData, 0, 0);
};

const loadTemplates = async (f) => {
    try {
        const templates = await axios.get('/templates');
        if (f) f(templates.data);
    } catch (error) {
        handleError(error);
    }
};

let previewRenderId = 0;
const fetchCanvas = async (txVal, tyVal, pxVal, pyVal, width, height) => {
    const RID = ++previewRenderId;
    const TILE_SIZE = 1000;
    const radius = Math.max(0, parseInt(previewBorder.value, 10) || 0);
    const startX = txVal * TILE_SIZE + pxVal - radius;
    const startY = tyVal * TILE_SIZE + pyVal - radius;
    const displayWidth = width + radius * 2;
    const displayHeight = height + radius * 2;
    const endX = startX + displayWidth;
    const endY = startY + displayHeight;
    const startTileX = Math.floor(startX / TILE_SIZE);
    const startTileY = Math.floor(startY / TILE_SIZE);
    const endTileX = Math.floor((endX - 1) / TILE_SIZE);
    const endTileY = Math.floor((endY - 1) / TILE_SIZE);
    const buffer = document.createElement('canvas');
    buffer.width = displayWidth;
    buffer.height = displayHeight;
    const bctx = buffer.getContext('2d');
    bctx.imageSmoothingEnabled = false;
    for (let txi = startTileX; txi <= endTileX; txi++) {
        for (let tyi = startTileY; tyi <= endTileY; tyi++) {
            try {
                const { data } = await axios.get('/canvas', { params: { tx: txi, ty: tyi } });
                const img = new Image();
                img.src = data.image;
                await img.decode();
                if (RID !== previewRenderId) return;
                const sx = txi === startTileX ? startX - txi * TILE_SIZE : 0;
                const sy = tyi === startTileY ? startY - tyi * TILE_SIZE : 0;
                const ex = txi === endTileX ? endX - txi * TILE_SIZE : TILE_SIZE;
                const ey = tyi === endTileY ? endY - tyi * TILE_SIZE : TILE_SIZE;
                const sw = ex - sx;
                const sh = ey - sy;
                const dx = txi * TILE_SIZE + sx - startX;
                const dy = tyi * TILE_SIZE + sy - startY;
                bctx.drawImage(img, sx, sy, sw, sh, dx, dy, sw, sh);
            } catch (error) {
                handleError(error);
                return;
            }
        }
    }
    if (RID !== previewRenderId) return;
    previewCanvas.width = displayWidth;
    previewCanvas.height = displayHeight;
    const ctx = previewCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, displayWidth, displayHeight);
    ctx.drawImage(buffer, 0, 0);
    ctx.globalAlpha = 0.5;
    ctx.drawImage(templateCanvas, radius, radius);
    ctx.globalAlpha = 1;
};

let currentTemplate = { width: 0, height: 0, data: [] };
const nearestimgdecoder = (imageData, width, height) => {
    const d = imageData.data;
    const matrix = Array.from({ length: width }, () => Array(height).fill(0));
    let ink = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            const a = d[i + 3];
            if (a === 255) {
                const r = d[i],
                    g = d[i + 1],
                    b = d[i + 2];
                const rgb = `${r},${g},${b}`;
                if (rgb === '158,189,255') matrix[x][y] = -1;
                else {
                    const id = colors[rgb] && usePaidColors.checked ? colors[rgb] : closest(rgb);
                    matrix[x][y] = id;
                }
                ink++;
            } else {
                matrix[x][y] = 0;
            }
        }
    }
    return { matrix, ink };
};

const processImageFile = (file, callback) => {
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const image = new Image();
            image.src = e.target.result;
            image.onload = async () => {
                const canvas = document.createElement('canvas');
                canvas.width = image.width;
                canvas.height = image.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(image, 0, 0);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const { matrix, ink } = nearestimgdecoder(imageData, canvas.width, canvas.height);
                const template = { width: canvas.width, height: canvas.height, ink, data: matrix };
                canvas.remove();
                callback(template);
            };
        };
        reader.readAsDataURL(file);
    }
};

const processEvent = (soft = false) => {
    if (usePaidColors && usePaidColors.__editHandler) {
        try {
            usePaidColors.removeEventListener('change', usePaidColors.__editHandler);
        } catch (_) {}
        usePaidColors.__editHandler = null;
    }
    currentTemplate = { width: 0, height: 0, data: [] };
    if (!soft && templateCanvas) {
        const c = templateCanvas.getContext('2d');
        c.clearRect(0, 0, templateCanvas.width, templateCanvas.height);
        templateCanvas.width = 0;
        templateCanvas.height = 0;
    }
    if (previewCanvas) {
        if (!soft) {
            const c2 = previewCanvas.getContext('2d');
            c2.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
            previewCanvas.style.display = 'none';
        }
    }
    const list = document.getElementById('paletteList');
    const uniqueEl = document.getElementById('paletteUnique');
    const totalEl = document.getElementById('paletteTotal');
    if (!soft && list) list.innerHTML = '';
    if (!soft && uniqueEl) uniqueEl.textContent = '0';
    if (!soft && totalEl) totalEl.textContent = '0';
    if (!soft) details.style.display = 'none';
    if (!soft) size.textContent = '';
    if (!soft) ink.textContent = '0';
    const file = convertInput.files[0];
    if (!file) return;
    templateName.value = file.name.replace(/\.[^/.]+$/, '');
    processImageFile(file, (template) => {
        currentTemplate = template;
        drawTemplate(template, templateCanvas);
        size.innerHTML = `${template.width}x${template.height}px`;
        ink.innerHTML = template.ink;
        details.style.display = 'block';
        renderPalette(template);
    });
};

convertInput.addEventListener('change', processEvent);
if (usePaidColors) {
    usePaidColors.addEventListener('change', () => {
        if (!convertInput?.files?.length) return;
        processEvent(true);
    });
}

previewCanvasButton?.addEventListener('click', async () => {
    const txVal = parseInt(tx.value, 10);
    const tyVal = parseInt(ty.value, 10);
    const pxVal = parseInt(px.value, 10);
    const pyVal = parseInt(py.value, 10);
    if (isNaN(txVal) || isNaN(tyVal) || isNaN(pxVal) || isNaN(pyVal) || currentTemplate.width === 0) {
        showMessage('Error', 'Please convert an image and enter valid coordinates before previewing.');
        return;
    }
    await fetchCanvas(txVal, tyVal, pxVal, pyVal, currentTemplate.width, currentTemplate.height);
    previewCanvas.style.display = 'block';
});

canBuyMaxCharges.addEventListener('change', () => {
    if (canBuyMaxCharges.checked) {
        canBuyCharges.checked = false;
        if (autoBuyNeededColors) autoBuyNeededColors.checked = false;
    }
});
canBuyCharges.addEventListener('change', () => {
    if (canBuyCharges.checked) {
        canBuyMaxCharges.checked = false;
        if (autoBuyNeededColors) autoBuyNeededColors.checked = false;
    }
});
autoBuyNeededColors?.addEventListener('change', () => {
    if (autoBuyNeededColors.checked) {
        if (typeof usePaidColors !== 'undefined' && usePaidColors && !usePaidColors.checked) {
            autoBuyNeededColors.checked = false;
            showMessage('Warning', "Enable 'Use premium (paid) colors' to auto-purchase premium colors.");
            return;
        }
        canBuyMaxCharges.checked = false;
        canBuyCharges.checked = false;
    }
});
if (usePaidColors) {
    usePaidColors.addEventListener('change', () => {
        const on = !!usePaidColors.checked;
        if (!on && autoBuyNeededColors) autoBuyNeededColors.checked = false;
    });
}

const resetTemplateForm = () => {
    killPreviewPipelines();
    templateForm.reset();
    if (convertInput) convertInput.value = '';
    templateFormTitle.textContent = 'Add Template';
    submitTemplate.innerHTML = '<img src="icons/addTemplate.svg">Add Template';
    delete templateForm.dataset.editId;
    details.style.display = 'none';
    previewCanvas.style.display = 'none';
    const editTmpltMsg = document.getElementById('editTmpltMsg');
    if (editTmpltMsg) editTmpltMsg.style.display = 'none';
    currentTemplate = { width: 0, height: 0, data: [] };
};

templateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isEditMode = !!templateForm.dataset.editId;
    if (!isEditMode && (!currentTemplate || currentTemplate.width === 0)) {
        showMessage('Error', 'Please convert an image before creating a template.');
        return;
    }
    const selectedUsers = Array.from(document.querySelectorAll('input[name="user_checkbox"]:checked')).map(
        (cb) => cb.value
    );
    if (selectedUsers.length === 0) {
        showMessage('Error', 'Please select at least one user.');
        return;
    }
    const data = {
        templateName: templateName.value,
        coords: [tx.value, ty.value, px.value, py.value].map(Number),
        userIds: selectedUsers,
        canBuyCharges: canBuyCharges.checked,
        canBuyMaxCharges: canBuyMaxCharges.checked,
        autoBuyNeededColors: !!autoBuyNeededColors?.checked && !!usePaidColors?.checked,
        antiGriefMode: antiGriefMode.checked,
        paintTransparentPixels: !!paintTransparent.checked,
    };
    if (currentTemplate && currentTemplate.width > 0) data.template = currentTemplate;
    try {
        if (isEditMode) {
            await axios.put(`/template/edit/${templateForm.dataset.editId}`, data);
            showMessage('Success', 'Template updated!');
        } else {
            await axios.post('/template', data);
            showMessage('Success', 'Template created!');
        }
        resetTemplateForm();
        openManageTemplates.click();
    } catch (error) {
        handleError(error);
    }
});

startAll.addEventListener('click', async () => {
    for (const child of templateList.children) {
        try {
            await axios.put(`/template/${child.id}`, { running: true });
        } catch (error) {
            handleError(error);
        }
    }
    showMessage('Success', 'Finished! Check console for details.');
    openManageTemplates.click();
});
stopAll.addEventListener('click', async () => {
    for (const child of templateList.children) {
        try {
            await axios.put(`/template/${child.id}`, { running: false });
        } catch (error) {
            handleError(error);
        }
    }
    showMessage('Success', 'Finished! Check console for details.');
    openManageTemplates.click();
});

let currentTab = main;
const changeTab = (el) => {
    if (currentTab === settings && typeof MODE_PREVIEW !== 'undefined' && MODE_PREVIEW.stopAll) {
        MODE_PREVIEW.stopAll();
    }
    if (currentTab === manageTemplates && templateUpdateInterval) {
        clearInterval(templateUpdateInterval);
        templateUpdateInterval = null;
    }
    currentTab.style.display = 'none';
    el.style.display = 'block';
    currentTab = el;
    if (currentTab === settings && typeof MODE_PREVIEW !== 'undefined' && MODE_PREVIEW.start) {
        setTimeout(() => {
            const ref = document.getElementById('modeReference');
            if (ref && MODE_PREVIEW.drawReference) MODE_PREVIEW.drawReference(ref);
            document.querySelectorAll('.mode-preview[data-mode]').forEach((cv) => MODE_PREVIEW.start(cv));
        }, 50);
    }
    if (currentTab === colorsManager) {
        initColorsManager().catch(console.error);
    }
};

openManageUsers.addEventListener('click', () => {
    userList.innerHTML = '';
    userForm.reset();
    totalCharges.textContent = '?';
    totalMaxCharges.textContent = '?';
    loadUsers((users) => {
        const userCount = Object.keys(users).length;
        if (manageUsersTitle) manageUsersTitle.textContent = `Existing Users (${userCount})`;
        for (const id of Object.keys(users)) {
            const user = document.createElement('div');
            user.className = 'user';
            user.id = `user-${id}`;
            const expirationDate = users[id].expirationDate;
            const expirationStr = expirationDate ? new Date(expirationDate * 1000).toLocaleString() : 'N/A';
            user.innerHTML = `
                <div class="user-info">
                    <span class="user-info-username">${users[id].name}</span>
                    <span class="user-info-id">(#${id})</span>
                    <div class="user-stats">
                        Charges: <b>?</b>/<b>?</b> | Level <b>?</b> <span class="level-progress">(?%)</span> | Droplets: <b>?</b> 
                        <br><span class="muted">Expires: <b>${expirationStr}</b></span>
                    </div>
                </div>
                <div class="user-actions">
                    <button class="delete-btn" title="Delete User"><img src="icons/remove.svg"></button>
                    <button class="json-btn" title="Get User Info"><img src="icons/code.svg"></button>
                    <button class="edit-btn" title="Edit User"><img src="icons/pencil.svg"></button>
                </div>`;
            user.querySelector('.delete-btn').addEventListener('click', () => {
                showConfirmation(
                    'Delete User',
                    `Are you sure you want to delete ${users[id].name} (#${id})? This will also remove them from all templates.`,
                    async () => {
                        try {
                            await axios.delete(`/user/${id}`);
                            showMessage('Success', 'User deleted.');
                            openManageUsers.click();
                        } catch (error) {
                            handleError(error);
                        }
                    }
                );
            });
            user.querySelector('.json-btn').addEventListener('click', async () => {
                try {
                    const response = await axios.get(`/user/status/${id}`);
                    const u = response.data;
                    const info = `<b>User:</b> <span style="color:#f97a1f">${u.name}</span><br><b>Charges:</b> <span style="color:#f97a1f">${Math.floor(u.charges.count)}</span>/<span style="color:#f97a1f">${u.charges.max}</span><br><b>Droplets:</b> <span style="color:#f97a1f">${u.droplets}</span><br>`;
                    showConfirmation('User Info', info + 'Copy RAW JSON to clipboard?', () => {
                        navigator.clipboard.writeText(JSON.stringify(u, null, 2));
                    });
                } catch (error) {
                    handleError(error);
                }
            });
            userList.appendChild(user);
        }
    });
    changeTab(manageUsers);
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

checkUserStatus.addEventListener('click', async () => {
    checkUserStatus.disabled = true;
    checkUserStatus.innerHTML = 'Checking...';
    const userElements = Array.from(document.querySelectorAll('.user'));
    let totalCurrent = 0;
    let totalMax = 0;
    try {
        const response = await axios.post('/users/status');
        const statuses = response.data;
        for (const userEl of userElements) {
            const id = userEl.id.split('-')[1];
            const status = statuses[id];
            const infoSpans = userEl.querySelectorAll('.user-info > span');
            const currentChargesEl = userEl.querySelector('.user-stats b:nth-of-type(1)');
            const maxChargesEl = userEl.querySelector('.user-stats b:nth-of-type(2)');
            const currentLevelEl = userEl.querySelector('.user-stats b:nth-of-type(3)');
            const dropletsEl = userEl.querySelector('.user-stats b:nth-of-type(4)');
            const levelProgressEl = userEl.querySelector('.level-progress');
            infoSpans.forEach((span) => (span.style.color = 'var(--warning-color)'));
            if (status && status.success) {
                const userInfo = status.data;
                const charges = Math.floor(userInfo.charges.count);
                const max = userInfo.charges.max;
                const level = Math.floor(userInfo.level);
                const progress = Math.round((userInfo.level % 1) * 100);
                currentChargesEl.textContent = charges;
                maxChargesEl.textContent = max;
                currentLevelEl.textContent = level;
                dropletsEl.textContent = userInfo.droplets;
                levelProgressEl.textContent = `(${progress}%)`;
                totalCurrent += charges;
                totalMax += max;
                infoSpans.forEach((span) => (span.style.color = 'var(--success-color)'));
            } else {
                currentChargesEl.textContent = 'ERR';
                maxChargesEl.textContent = 'ERR';
                currentLevelEl.textContent = '?';
                dropletsEl.textContent = '?';
                levelProgressEl.textContent = '(?%)';
                infoSpans.forEach((span) => (span.style.color = 'var(--error-color)'));
            }
        }
    } catch (error) {
        handleError(error);
        userElements.forEach((userEl) => {
            const infoSpans = userEl.querySelectorAll('.user-info > span');
            infoSpans.forEach((span) => (span.style.color = 'var(--error-color)'));
        });
    }
    totalCharges.textContent = totalCurrent;
    totalMaxCharges.textContent = totalMax;
    checkUserStatus.disabled = false;
    checkUserStatus.innerHTML = '<img src="icons/check.svg">Check Account Status';
});

openAddTemplate.addEventListener('click', () => {
    resetTemplateForm();
    userSelectList.innerHTML = '';
    loadUsers((users) => {
        if (Object.keys(users).length === 0) {
            userSelectList.innerHTML = '<span>No users added. Please add a user first.</span>';
            return;
        }
        for (const id of Object.keys(users)) {
            const userDiv = document.createElement('div');
            userDiv.className = 'user-select-item';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `user_${id}`;
            checkbox.name = 'user_checkbox';
            checkbox.value = id;
            const label = document.createElement('label');
            label.className = 'label-margin0';
            label.htmlFor = `user_${id}`;
            label.textContent = `${users[id].name} (#${id})`;
            userDiv.append(checkbox, label);
            userSelectList.appendChild(userDiv);
        }
    });
    changeTab(addTemplate);
});
selectAllUsers.addEventListener('click', () => {
    document.querySelectorAll('#userSelectList input[type="checkbox"]').forEach((cb) => (cb.checked = true));
});
document.getElementById('unselectAllUsers')?.addEventListener('click', () => {
    document.querySelectorAll('#userSelectList input[type="checkbox"]').forEach((cb) => (cb.checked = false));
});

document.getElementById('HideSensInfo').addEventListener('click', function () {
    const btn = this;
    const elements = document.querySelectorAll('.user-info-username, .user-actions, .user-info-id');
    const isHidden = btn.dataset.hidden === 'true';
    elements.forEach((el) => {
        if (!isHidden) {
            el.style.setProperty('display', 'none', 'important');
        } else {
            el.style.removeProperty('display');
        }
    });
    btn.textContent = isHidden ? 'Hide Sensitive Info' : 'Show Sensitive Info';
    btn.dataset.hidden = !isHidden;
});

let createToggleButton = (template, id, buttonsContainer, statusSpan) => {
    const button = document.createElement('button');
    const isRunning = template.running;
    button.className = isRunning ? 'destructive-button button-templates' : 'primary-button button-templates';
    button.innerHTML = `<img src="icons/${isRunning ? 'pause' : 'play'}.svg">${isRunning ? 'Stop' : 'Start'}`;
    button.addEventListener('click', async () => {
        try {
            await axios.put(`/template/${id}`, { running: !isRunning });
            template.running = !isRunning;
            const newButton = createToggleButton(template, id, buttonsContainer, statusSpan);
            button.replaceWith(newButton);
        } catch (error) {
            handleError(error);
        }
    });
    return button;
};

const updateTemplateStatus = async () => {
    try {
        const { data: templates } = await axios.get('/templates');
        for (const id in templates) {
            const t = templates[id];
            const templateElement = $(id);
            if (!templateElement) continue;
            const total = t.totalPixels || t.template?.width * t.template?.height || 1;
            const remaining = typeof t.pixelsRemaining === 'number' ? t.pixelsRemaining : total;
            const completed = Math.max(0, total - remaining);
            const percent = Math.floor((completed / total) * 100);
            const progressBar = templateElement.querySelector('.progress-bar');
            const progressBarText = templateElement.querySelector('.progress-bar-text');
            const pixelCount = templateElement.querySelector('.pixel-count');
            if (progressBar) progressBar.style.width = `${percent}%`;
            if (progressBarText) progressBarText.textContent = `${percent}% | ${t.status}`;
            if (pixelCount) pixelCount.textContent = `${completed} / ${total}`;
            if (t.status === 'Finished.' || t.status === 'Finished') {
                progressBar.classList.add('finished');
                progressBar.classList.remove('stopped');
            } else if (!t.running) {
                progressBar.classList.add('stopped');
                progressBar.classList.remove('finished');
            } else {
                progressBar.classList.remove('stopped', 'finished');
            }
        }
    } catch (error) {
        console.warn('Failed to update template statuses:', error);
    }
};

openManageTemplates.addEventListener('click', () => {
    templateList.innerHTML = '';
    if (templateUpdateInterval) {
        clearInterval(templateUpdateInterval);
        templateUpdateInterval = null;
    }
    loadUsers((users) => {
        loadTemplates((templates) => {
            for (const id of Object.keys(templates)) {
                const t = templates[id];
                const template = document.createElement('div');
                template.id = id;
                template.className = 'template';
                const total = t.totalPixels || t.template?.width * t.template?.height || 1;
                const remaining = typeof t.pixelsRemaining === 'number' ? t.pixelsRemaining : total;
                const completed = Math.max(0, total - remaining);
                const percent = Math.floor((completed / total) * 100);
                const infoSpan = document.createElement('span');
                infoSpan.className = 'template-info';
                const meta = document.createElement('div');
                meta.className = 't-meta';
                meta.innerHTML = `<div><span class="t-templates-enabled">Coords:</span> ${t.coords.join(', ')}</div><div><span class="t-templates-enabled">Pixels:</span> <span class="pixel-count">${completed} / ${total}</span></div>`;
                const nameDiv = document.createElement('div');
                nameDiv.className = 't-name';
                nameDiv.innerHTML = `<b>Template name: ${t.name}</b>`;
                infoSpan.appendChild(nameDiv);
                infoSpan.appendChild(meta);
                template.appendChild(infoSpan);
                const canvas = document.createElement('canvas');
                drawTemplate(t.template, canvas);
                template.appendChild(canvas);
                const actions = document.createElement('div');
                actions.className = 'template-actions';
                const progressBarContainer = document.createElement('div');
                progressBarContainer.className = 'progress-bar-container';
                const progressBar = document.createElement('div');
                progressBar.className = 'progress-bar';
                progressBar.style.width = `${percent}%`;
                const progressBarText = document.createElement('span');
                progressBarText.className = 'progress-bar-text';
                progressBarText.textContent = `${percent}% | ${t.status}`;
                if (t.status === 'Finished.' || t.status === 'Finished') progressBar.classList.add('finished');
                else if (!t.running) progressBar.classList.add('stopped');
                progressBarContainer.append(progressBar, progressBarText);
                actions.appendChild(progressBarContainer);
                const buttonsRow = document.createElement('div');
                buttonsRow.className = 'template-actions-row';
                const toggleButton = createToggleButton(t, id, buttonsRow, null);
                buttonsRow.appendChild(toggleButton);
                const previewButton = document.createElement('button');
                previewButton.className = 'secondary-button button-templates';
                previewButton.innerHTML = '<img src="icons/eye.svg">Preview';
                previewButton.addEventListener('click', () => showManageTemplatePreview(t));
                buttonsRow.appendChild(previewButton);
                const editButton = document.createElement('button');
                editButton.className = 'secondary-button button-templates';
                editButton.innerHTML = '<img src="icons/settings.svg">Edit';
                editButton.addEventListener('click', () => {
                    openAddTemplate.click();
                    templateFormTitle.textContent = `Edit Template: ${t.name}`;
                    submitTemplate.innerHTML = '<img src="icons/edit.svg">Save Changes';
                    templateForm.dataset.editId = id;
                    templateName.value = t.name;
                    [tx.value, ty.value, px.value, py.value] = t.coords;
                    canBuyCharges.checked = t.canBuyCharges;
                    canBuyMaxCharges.checked = t.canBuyMaxCharges;
                    if (autoBuyNeededColors) autoBuyNeededColors.checked = !!t.autoBuyNeededColors;
                    antiGriefMode.checked = t.antiGriefMode;
                    paintTransparent.checked = !!t.paintTransparentPixels;
                    setTimeout(() => {
                        document.querySelectorAll('input[name="user_checkbox"]').forEach((cb) => {
                            cb.checked = t.userIds.includes(cb.value);
                        });
                    }, 0);
                    fillEditorFromTemplate(t);
                });
                buttonsRow.appendChild(editButton);
                const delButton = document.createElement('button');
                delButton.className = 'destructive-button button-templates';
                delButton.innerHTML = '<img src="icons/remove.svg">Delete';
                delButton.addEventListener('click', () => {
                    showConfirmation(
                        'Delete Template',
                        `Are you sure you want to delete template "${t.name}"?`,
                        async () => {
                            try {
                                await axios.delete(`/template/${id}`);
                                openManageTemplates.click();
                            } catch (error) {
                                handleError(error);
                            }
                        }
                    );
                });
                buttonsRow.appendChild(delButton);
                actions.appendChild(buttonsRow);
                infoSpan.appendChild(actions);
                templateList.appendChild(template);
            }
            templateUpdateInterval = setInterval(updateTemplateStatus, 2000);
        });
    });
    changeTab(manageTemplates);
});

openSettings.addEventListener('click', async () => {
    try {
        const response = await axios.get('/settings');
        const currentSettings = response.data;
        setModeSelectionUI(currentSettings.drawingMethod);
        turnstileNotifications.checked = currentSettings.turnstileNotifications;
        accountCooldown.value = currentSettings.accountCooldown / 1000;
        purchaseCooldown.value = currentSettings.purchaseCooldown / 1000;
        accountCheckCooldown.value = (currentSettings.accountCheckCooldown || 0) / 1000;
        dropletReserve.value = currentSettings.dropletReserve;
        antiGriefStandby.value = currentSettings.antiGriefStandby / 60000;
        chargeThreshold.value = currentSettings.chargeThreshold * 100;
        alwaysDrawOnCharge.checked = !!currentSettings.alwaysDrawOnCharge;
        if (maxPixelsPerPass) {
            const mpp = Number(currentSettings.maxPixelsPerPass);
            maxPixelsPerPass.value = Number.isFinite(mpp) ? String(mpp) : '0';
        }
        seedCountHidden.value = currentSettings.seedCount ?? 2;
        window.BURST_SEED_COUNT = currentSettings.seedCount ?? 2;
        chargeThresholdContainer.style.display = alwaysDrawOnCharge.checked ? 'none' : 'block';
        const speed0 = parseFloat(localStorage.getItem('wplacer_preview_speed') || '1');
        if (previewSpeed) {
            previewSpeed.value = speed0;
            if (previewSpeedLabel) previewSpeedLabel.textContent = `${speed0}×`;
            if (typeof MODE_PREVIEW !== 'undefined' && MODE_PREVIEW.setSpeed)
                MODE_PREVIEW.setSpeed(speed0, { silent: true });
        }
        const proxyEnabled = $('proxyEnabled'),
            proxyRotationMode = $('proxyRotationMode'),
            logProxyUsage = $('logProxyUsage'),
            proxyCount = $('proxyCount'),
            proxyFormContainer = $('proxyFormContainer');
        proxyEnabled.checked = !!currentSettings.proxyEnabled;
        proxyRotationMode.value = currentSettings.proxyRotationMode || 'sequential';
        logProxyUsage.checked = !!currentSettings.logProxyUsage;
        proxyCount.textContent = String(currentSettings.proxyCount ?? 0);
        proxyFormContainer.style.display = proxyEnabled.checked ? 'block' : 'none';
    } catch (error) {
        handleError(error);
    }
    changeTab(settings);
});

function setModeSelectionUI(method) {
    document.querySelectorAll('.mode-card').forEach((card) => {
        const mode = card.dataset.mode;
        if (!mode) return;
        if (mode === method) card.classList.add('selected');
        else card.classList.remove('selected');
    });
}

document.addEventListener('click', async (e) => {
    const card = e.target.closest('.mode-card');
    if (!card || !card.dataset.mode) return;
    const mode = card.dataset.mode;
    if (card.classList.contains('selected')) return;
    setModeSelectionUI(mode);
    try {
        await axios.put('/settings', { drawingMethod: mode });
        showMessage('Success', `Drawing mode set to "${mode}".`);
    } catch (error) {
        handleError(error);
    }
});

if (seedCountHidden) {
    seedCountHidden.addEventListener('change', async () => {
        try {
            let n = parseInt(seedCountHidden.value, 10);
            if (!Number.isFinite(n) || n < 1) n = 1;
            if (n > 16) n = 16;
            seedCountHidden.value = n;
            await axios.put('/settings', { seedCount: n });
            window.BURST_SEED_COUNT = n;
            showMessage('Success', `Burst seed count updated to ${n}.`);
            if (typeof MODE_PREVIEW !== 'undefined' && MODE_PREVIEW.stopAll && MODE_PREVIEW.start) {
                MODE_PREVIEW.stopAll();
                document.querySelectorAll('.mode-preview[data-mode]').forEach((cv) => MODE_PREVIEW.start(cv));
            }
        } catch (error) {
            handleError(error);
        }
    });
}

turnstileNotifications.addEventListener('change', async () => {
    try {
        await axios.put('/settings', { turnstileNotifications: turnstileNotifications.checked });
        showMessage('Success', 'Notification setting saved!');
    } catch (error) {
        handleError(error);
    }
});
accountCooldown.addEventListener('change', async () => {
    try {
        const v = parseInt(accountCooldown.value, 10) * 1000;
        if (isNaN(v) || v < 0) {
            showMessage('Error', 'Please enter a valid non-negative number.');
            return;
        }
        await axios.put('/settings', { accountCooldown: v });
        showMessage('Success', 'Account cooldown saved!');
    } catch (error) {
        handleError(error);
    }
});
purchaseCooldown.addEventListener('change', async () => {
    try {
        const v = parseInt(purchaseCooldown.value, 10) * 1000;
        if (isNaN(v) || v < 0) {
            showMessage('Error', 'Please enter a valid non-negative number.');
            return;
        }
        await axios.put('/settings', { purchaseCooldown: v });
        showMessage('Success', 'Purchase cooldown saved!');
    } catch (error) {
        handleError(error);
    }
});
accountCheckCooldown.addEventListener('change', async () => {
    try {
        const v = parseInt(accountCheckCooldown.value, 10) * 1000;
        if (isNaN(v) || v < 0) {
            showMessage('Error', 'Please enter a valid non-negative number.');
            return;
        }
        await axios.put('/settings', { accountCheckCooldown: v });
        showMessage('Success', 'Account check cooldown saved!');
    } catch (error) {
        handleError(error);
    }
});
dropletReserve.addEventListener('change', async () => {
    try {
        const v = parseInt(dropletReserve.value, 10);
        if (isNaN(v) || v < 0) {
            showMessage('Error', 'Please enter a valid non-negative number.');
            return;
        }
        await axios.put('/settings', { dropletReserve: v });
        showMessage('Success', 'Droplet reserve saved!');
    } catch (error) {
        handleError(error);
    }
});
antiGriefStandby.addEventListener('change', async () => {
    try {
        const v = parseInt(antiGriefStandby.value, 10) * 60000;
        if (isNaN(v) || v < 60000) {
            showMessage('Error', 'Please enter a valid number (at least 1 minute).');
            return;
        }
        await axios.put('/settings', { antiGriefStandby: v });
        showMessage('Success', 'Anti-grief standby time saved!');
    } catch (error) {
        handleError(error);
    }
});
chargeThreshold.addEventListener('change', async () => {
    try {
        const v = parseInt(chargeThreshold.value, 10);
        if (isNaN(v) || v < 1 || v > 100) {
            showMessage('Error', 'Please enter a valid percentage between 1 and 100.');
            return;
        }
        await axios.put('/settings', { chargeThreshold: v / 100 });
        showMessage('Success', 'Charge threshold saved!');
    } catch (error) {
        handleError(error);
    }
});
alwaysDrawOnCharge.addEventListener('change', async () => {
    try {
        await axios.put('/settings', { alwaysDrawOnCharge: alwaysDrawOnCharge.checked });
        showMessage('Success', 'Always-draw-on-charge setting saved!');
        chargeThresholdContainer.style.display = alwaysDrawOnCharge.checked ? 'none' : 'block';
    } catch (error) {
        handleError(error);
    }
});
maxPixelsPerPass?.addEventListener('change', async () => {
    try {
        const raw = parseInt(maxPixelsPerPass.value, 10);
        const val = isNaN(raw) ? 0 : Math.max(0, raw | 0);
        maxPixelsPerPass.value = String(val);
        await axios.put('/settings', { maxPixelsPerPass: val });
        showMessage('Success', 'Max pixels per pass saved!');
    } catch (error) {
        handleError(error);
    }
});

tx.addEventListener('blur', () => {
    const raw = (tx.value || '').trim();
    const urlMatch = raw.match(/pixel\/(\d+)\/(\d+)\?x=(\d+)&y=(\d+)/i);
    if (urlMatch) {
        tx.value = urlMatch[1];
        ty.value = urlMatch[2];
        px.value = urlMatch[3];
        py.value = urlMatch[4];
        return;
    }
    const cleaned = raw.replace(/[()]/g, '');
    const labeledMatch = cleaned.match(
        /Tl\s*X\s*:\s*(\d+)\s*,?\s*Tl\s*Y\s*:\s*(\d+)\s*,?\s*Px\s*X\s*:\s*(\d+)\s*,?\s*Px\s*Y\s*:\s*(\d+)/i
    );
    if (labeledMatch) {
        tx.value = labeledMatch[1];
        ty.value = labeledMatch[2];
        px.value = labeledMatch[3];
        py.value = labeledMatch[4];
        return;
    }
    const nums = cleaned.match(/\d+/g);
    if (nums && nums.length >= 4) {
        [tx.value, ty.value, px.value, py.value] = nums.slice(0, 4);
    } else {
        tx.value = raw.replace(/[^0-9]/g, '');
    }
});
[ty, px, py].forEach((input) => {
    input.addEventListener('blur', () => {
        input.value = input.value.replace(/[^0-9]/g, '');
    });
});

const activeTemplatesBar = $('activeTemplatesBar');
const activeTemplatesBarContent = $('activeTemplatesBarContent');
const drawTemplatePreview = (t, canvas) => {
    const maxSize = 56;
    const scale = Math.min(maxSize / t.width, maxSize / t.height, 1);
    const w = Math.max(1, Math.round(t.width * scale));
    const h = Math.max(1, Math.round(t.height * scale));
    const temp = document.createElement('canvas');
    temp.width = t.width;
    temp.height = t.height;
    drawTemplate(t, temp);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(temp, 0, 0, w, h);
    temp.remove();
};
async function refreshActiveBar() {
    try {
        const resp = await axios.get('/templates');
        const tpls = resp.data || {};
        const active = Object.entries(tpls).filter(([, t]) => t.running);
        activeTemplatesBarContent.innerHTML = '';
        if (active.length === 0) {
            activeTemplatesBar.classList.add('hidden');
            return;
        }
        activeTemplatesBar.classList.remove('hidden');
        for (const [id, t] of active) {
            const item = document.createElement('div');
            item.className = 'active-item';
            const preview = document.createElement('canvas');
            drawTemplatePreview(t.template, preview);
            const meta = document.createElement('div');
            meta.className = 'meta';
            const title = document.createElement('div');
            title.className = 'title';
            title.textContent = t.name;
            const actions = document.createElement('div');
            actions.className = 'actions';
            const stopBtn = document.createElement('button');
            stopBtn.className = 'mini-btn destructive';
            stopBtn.innerHTML = '<img src="icons/pause.svg">Stop';
            stopBtn.addEventListener('click', async () => {
                try {
                    await axios.put(`/template/${id}`, { running: false });
                    showMessage('Success', `Template "${t.name}" stopped.`);
                } catch (e) {
                    handleError(e);
                } finally {
                    refreshActiveBar();
                    if (currentTab === manageTemplates) openManageTemplates.click();
                }
            });
            const editBtn = document.createElement('button');
            editBtn.className = 'mini-btn';
            editBtn.innerHTML = '<img src="icons/settings.svg">Edit';
            editBtn.addEventListener('click', () => {
                openAddTemplate.click();
                templateFormTitle.textContent = `Edit Template: ${t.name}`;
                submitTemplate.innerHTML = '<img src="icons/edit.svg">Save Changes';
                templateForm.dataset.editId = id;
                templateName.value = t.name;
                [tx.value, ty.value, px.value, py.value] = t.coords;
                canBuyCharges.checked = t.canBuyCharges;
                canBuyMaxCharges.checked = t.canBuyMaxCharges;
                antiGriefMode.checked = t.antiGriefMode;
                paintTransparent.checked = !!t.paintTransparentPixels;
                setTimeout(() => {
                    document.querySelectorAll('input[name="user_checkbox"]').forEach((cb) => {
                        cb.checked = t.userIds.includes(cb.value);
                    });
                }, 0);
                fillEditorFromTemplate(t);
            });
            actions.append(stopBtn, editBtn);
            meta.append(title, actions);
            item.append(preview, meta);
            activeTemplatesBarContent.appendChild(item);
        }
    } catch (e) {
        console.warn('Failed to refresh active bar:', e);
    }
}
setInterval(refreshActiveBar, 5000);
const originalCreateToggleButton = createToggleButton;
createToggleButton = function (template, id, buttonsContainer, statusSpan) {
    const btn = originalCreateToggleButton(template, id, buttonsContainer, statusSpan);
    btn.addEventListener('click', () => setTimeout(refreshActiveBar, 300));
    return btn;
};
startAll.addEventListener('click', () => setTimeout(refreshActiveBar, 500));
stopAll.addEventListener('click', () => setTimeout(refreshActiveBar, 500));
openManageTemplates.addEventListener('click', () => setTimeout(refreshActiveBar, 300));
document.addEventListener('DOMContentLoaded', refreshActiveBar);

// Mode preview module stub (kept minimal to avoid size; UI still works without animation)
const MODE_PREVIEW = (() => ({ start: () => {}, stopAll: () => {}, drawReference: () => {}, setSpeed: () => {} }))();

// Colors Manager simplified placeholders
const colorsManager = $('colorsManager'),
    paletteAllColors = $('paletteAllColors'),
    colorDetailsCard = $('colorDetailsCard'),
    selectedColorTitle = $('selectedColorTitle'),
    selectedColorKind = $('selectedColorKind'),
    selectedColorId = $('selectedColorId'),
    selectedColorSwatch = $('selectedColorSwatch'),
    usersHaveColor = $('usersHaveColor'),
    usersNoColor = $('usersNoColor'),
    selectAllNoColor = $('selectAllNoColor'),
    UnselectAllNoColor = $('UnselectAllNoColor'),
    purchaseColorBtn = $('purchaseColorBtn'),
    purchaseReport = $('purchaseReport'),
    editTmpltMsg = $('editTmpltMsg');
let COLORS_INIT = false;
let CURRENT_SELECTED_COLOR = null;
const USERS_COLOR_STATE = {};
const COLORS_CACHE_KEY = 'wplacer_colors_cache_v1';
let COLORS_CACHE = null;
try {
    COLORS_CACHE = JSON.parse(localStorage.getItem(COLORS_CACHE_KEY) || 'null');
} catch (_) {
    COLORS_CACHE = null;
}
const saveColorsCache = () => {
    try {
        localStorage.setItem(COLORS_CACHE_KEY, JSON.stringify(COLORS_CACHE));
    } catch (_) {}
};
const colorsLastCheckLabel = $('colorsLastCheckLabel'),
    usersColorsLastCheckLabel = $('usersColorsLastCheckLabel'),
    checkColorsAll = $('checkColorsAll'),
    loadColorsCacheBtn = $('loadColorsCache');
const COLORS = [
    { id: 0, name: 'Transparent', rgb: [0, 0, 0] },
    { id: 1, name: 'Black', rgb: [0, 0, 0] },
];
function getContrastColor(r, g, b) {
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    return l > 186 ? '#000' : '#fff';
}
function buildAllColorsPalette() {
    if (!paletteAllColors) return;
    paletteAllColors.innerHTML = '';
}
async function loadUsersColorState() {
    /* noop minimal */
}
function showColorDetails(_id) {
    colorDetailsCard.style.display = 'block';
}
async function initColorsManager() {
    if (!COLORS_INIT) {
        buildAllColorsPalette();
        COLORS_INIT = true;
    }
    colorDetailsCard.style.display = 'none';
}
selectAllNoColor?.addEventListener('click', () => {
    usersNoColor.querySelectorAll('input[type="checkbox"]').forEach((cb) => (cb.checked = true));
});
UnselectAllNoColor?.addEventListener('click', () => {
    usersNoColor.querySelectorAll('input[type="checkbox"]').forEach((cb) => (cb.checked = false));
});
purchaseColorBtn?.addEventListener('click', () => showMessage('Info', 'Not implemented in this demo.'));

function killPreviewPipelines() {
    if (typeof previewRenderId !== 'undefined') previewRenderId++;
    if (previewCanvas) {
        const c = previewCanvas.getContext('2d');
        if (c) c.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
        previewCanvas.width = 0;
        previewCanvas.height = 0;
        previewCanvas.style.display = 'none';
    }
    if (templateCanvas) {
        const c2 = templateCanvas.getContext('2d');
        if (c2) c2.clearRect(0, 0, templateCanvas.width, templateCanvas.height);
        templateCanvas.width = 0;
        templateCanvas.height = 0;
    }
    const ov = document.getElementById('mtPreviewOverlay');
    if (ov) ov.style.display = 'none';
}
function fillEditorFromTemplate(t) {
    killPreviewPipelines();
    if (convertInput) convertInput.value = '';
    try {
        if (previewCanvas) {
            previewCanvas.width = 0;
            previewCanvas.height = 0;
            previewCanvas.style.display = 'none';
        }
        if (templateCanvas) {
            const ctx = templateCanvas.getContext('2d');
            if (ctx) ctx.clearRect(0, 0, templateCanvas.width, templateCanvas.height);
            templateCanvas.width = 0;
            templateCanvas.height = 0;
        }
        const list = document.getElementById('paletteList');
        const uniqueEl = document.getElementById('paletteUnique');
        const totalEl = document.getElementById('paletteTotal');
        if (list) list.innerHTML = '';
        if (uniqueEl) uniqueEl.textContent = '0';
        if (totalEl) totalEl.textContent = '0';
        currentTemplate = { width: 0, height: 0, data: [] };
        if (usePaidColors && usePaidColors.__editHandler) {
            usePaidColors.removeEventListener('change', usePaidColors.__editHandler);
            usePaidColors.__editHandler = null;
        }
    } catch (_) {}
    const tpl = t?.template;
    if (!tpl || !tpl.width || !tpl.height) return;
    const paidVariant = { width: tpl.width, height: tpl.height, data: tpl.data.map((col) => col.slice()), ink: 0 };
    const apply = (variant) => {
        currentTemplate = variant;
        drawTemplate(currentTemplate, templateCanvas);
        details.style.display = 'block';
        size.textContent = `${currentTemplate.width}x${currentTemplate.height}px`;
        ink.textContent = String(0);
        const list = document.getElementById('paletteList');
        if (list) list.innerHTML = '';
        const editMsg = document.getElementById('editTmpltMsg');
        if (editMsg) editMsg.style.display = 'block';
    };
    apply(paidVariant);
}
