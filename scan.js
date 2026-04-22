// ============================================
// Ticket Scanner Application
// QR Code Scanning & Validation
// ============================================

let currentMode = null;
let video = null;
let canvas = null;
let animationId = null;
let flashEnabled = false;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
});

// ==================== PARTICLES ====================
function initParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 50; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 20 + 's';
    particle.style.animationDuration = (15 + Math.random() * 10) + 's';
    container.appendChild(particle);
  }
}

// ==================== MODE SELECTION ====================
function selectMode(mode) {
  currentMode = mode;
  
  const modeSelection = document.getElementById('modeSelection');
  const cameraMode = document.getElementById('cameraMode');
  const manualMode = document.getElementById('manualMode');
  
  // Hide mode selection
  if (modeSelection) modeSelection.style.display = 'none';
  
  if (mode === 'camera') {
    if (cameraMode) cameraMode.style.display = 'block';
    initCamera();
  } else if (mode === 'manual') {
    if (manualMode) manualMode.style.display = 'block';
    const qrCodeInput = document.getElementById('qrCodeInput');
    if (qrCodeInput) qrCodeInput.focus();
  }
}

function backToMode() {
  // Stop camera if running
  if (currentMode === 'camera') {
    stopCamera();
  }
  
  currentMode = null;
  
  const modeSelection = document.getElementById('modeSelection');
  const cameraMode = document.getElementById('cameraMode');
  const manualMode = document.getElementById('manualMode');
  
  if (modeSelection) modeSelection.style.display = 'block';
  if (cameraMode) cameraMode.style.display = 'none';
  if (manualMode) manualMode.style.display = 'none';
  
  // Clear any error states
  if (video) {
    video.srcObject = null;
  }
}

// ==================== CAMERA SCANNER ====================
function initCamera() {
  video = document.getElementById('video');
  canvas = document.getElementById('canvas');
  
  if (!video) {
    console.error('Video element not found');
    alert('Video element missing from page');
    backToMode();
    return;
  }
  
  // Check if browser supports getUserMedia
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Your browser does not support camera access. Please use Manual Entry instead.');
    backToMode();
    return;
  }
  
  // Request camera access with improved error handling
  navigator.mediaDevices.getUserMedia({ 
    video: { 
      facingMode: 'environment',
      width: { ideal: 1280 }, 
      height: { ideal: 720 }
    },
    audio: false
  }).then(stream => {
    video.srcObject = stream;
    video.onloadedmetadata = () => {
      video.play().catch(err => {
        console.error('Video play error:', err);
        alert('Could not start video stream. Please try again.');
        stopCamera();
        backToMode();
      });
      scanQRCode();
    };
    video.onerror = (err) => {
      console.error('Video error:', err);
      alert('Error accessing camera stream');
      stopCamera();
      backToMode();
    };
  }).catch(err => {
    console.error('Camera error:', err);
    let errorMsg = 'Camera Access Denied';
    
    if (err.name === 'NotAllowedError') {
      errorMsg = 'Camera permission denied. Please enable camera access in your browser settings.';
    } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
      errorMsg = 'No camera device found. Please use Manual Entry instead.';
    } else if (err.name === 'NotReadableError') {
      errorMsg = 'Camera is already in use by another application.';
    } else if (err.name === 'SecurityError') {
      errorMsg = 'Camera access requires HTTPS connection. Please ensure you\'re using a secure connection.';
    }
    
    alert(errorMsg);
    backToMode();
  });
}

function stopCamera() {
  if (video && video.srcObject) {
    const tracks = video.srcObject.getTracks();
    tracks.forEach(track => track.stop());
  }
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
}

function scanQRCode() {
  if (!video || !canvas || !video.srcObject) {
    console.warn('Video stream not available, stopping scan');
    return;
  }
  
  try {
    const ctx = canvas.getContext('2d');
    
    // Check if video has valid dimensions
    if (video.videoWidth <= 0 || video.videoHeight <= 0) {
      animationId = requestAnimationFrame(scanQRCode);
      return;
    }
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert'
    });
    
    if (code) {
      // QR Code detected
      stopCamera();
      validateAndDisplayTicket(code.data);
    } else {
      // Continue scanning
      animationId = requestAnimationFrame(scanQRCode);
    }
  } catch (err) {
    console.error('Scanning error:', err);
    animationId = requestAnimationFrame(scanQRCode);
  }
}

function toggleFlash() {
  // Flash functionality would be implemented based on device capabilities
  const flashBtn = document.getElementById('toggleFlash');
  
  if (video && video.srcObject) {
    const track = video.srcObject.getVideoTracks()[0];
    
    if (track && track.getCapabilities().torch) {
      track.applyConstraints({
        advanced: [{ torch: !flashEnabled }]
      }).then(() => {
        flashEnabled = !flashEnabled;
        flashBtn.classList.toggle('active', flashEnabled);
      });
    } else {
      alert('Flash not available on this device');
    }
  }
}

// ==================== MANUAL ENTRY ====================
function processManualEntry(event) {
  event.preventDefault();
  
  const ticketIdInput = document.getElementById('ticketIdInput');
  const qrCodeInput = document.getElementById('qrCodeInput');
  
  if (!ticketIdInput || !qrCodeInput) {
    console.error('Input elements not found');
    showScanResult(false, '⚠️ Form Error', '<div class="ticket-display"><p>Form elements not found. Please refresh the page.</p></div>');
    return;
  }
  
  const ticketId = ticketIdInput.value.trim();
  const qrData = qrCodeInput.value.trim();
  
  // Validation
  if (!ticketId && !qrData) {
    showScanResult(false, '⚠️ Missing Information', `
      <div class="ticket-display">
        <p>Please enter either:</p>
        <ul style="text-align: left; margin: 15px 0;">
          <li>Your <strong>Ticket ID</strong>, OR</li>
          <li>The <strong>QR Code Data</strong></li>
        </ul>
        <p style="font-size: 12px; color: #999; margin-top: 15px;">You can find both on your ticket confirmation email.</p>
      </div>
    `);
    return;
  }
  
  // Validate ticket ID format if provided
  if (ticketId && ticketId.length < 10) {
    showScanResult(false, '⚠️ Invalid Format', `
      <div class="ticket-display">
        <p>Ticket ID appears to be incomplete.</p>
        <p style="font-size: 12px; color: #999; margin-top: 15px;">Ticket IDs typically start with "TKT" followed by numbers and letters.</p>
      </div>
    `);
    return;
  }
  
  // Use ticket ID if provided, otherwise use QR data
  const dataToValidate = ticketId || qrData;
  
  // Show loading state
  const submitButton = document.querySelector('#manualForm [type="submit"]');
  if (submitButton) submitButton.disabled = true;
  
  // Validate and display ticket
  setTimeout(() => {
    validateAndDisplayTicket(dataToValidate);
    if (submitButton) submitButton.disabled = false;
  }, 500);
}

// ==================== TICKET VALIDATION ====================
function validateAndDisplayTicket(qrData) {
  try {
    // Get user tickets from localStorage
    const userTickets = JSON.parse(localStorage.getItem('userTickets')) || [];
    const allEvents = JSON.parse(localStorage.getItem('allEvents')) || [];
    
    // Search for ticket by QR data or ticket ID
    let matchedTicket = null;
    let ticketIndex = -1;
    
    // First, try exact ticket ID match
    for (let i = 0; i < userTickets.length; i++) {
      let ticket = userTickets[i];
      if (ticket.id === qrData) {
        matchedTicket = ticket;
        ticketIndex = i;
        break;
      }
    }
    
    // If not found, try partial matches
    if (!matchedTicket) {
      for (let i = 0; i < userTickets.length; i++) {
        let ticket = userTickets[i];
        // Check if QR data matches ticket's QR code
        if (ticket.qrData && ticket.qrData.includes(qrData.substring(0, Math.min(10, qrData.length)))) {
          matchedTicket = ticket;
          ticketIndex = i;
          break;
        }
        // Check if QR input contains ticket ID
        if (qrData.includes(ticket.id)) {
          matchedTicket = ticket;
          ticketIndex = i;
          break;
        }
      }
    }
    
    if (matchedTicket) {
      // Find event details
      const event = allEvents.find(e => e.id === matchedTicket.eventId);
      
      // Check if ticket is active
      if (matchedTicket.status === 'active') {
        // Check if already scanned/used
        if (matchedTicket.scanned || matchedTicket.used) {
          showScanResult(false, '⚠️ Already Used', `
            <div class="ticket-display">
              <p style="color: #ff6b6b; font-weight: 600;">This ticket has already been scanned.</p>
              <p><strong>Ticket Type:</strong> ${matchedTicket.ticketType || 'Standard'}</p>
              <p><strong>Customer:</strong> ${matchedTicket.customerName}</p>
              <p><strong>First Scan Time:</strong> ${new Date(matchedTicket.firstScanTime).toLocaleString('en-IN')}</p>
              <p><strong>Ticket ID:</strong> <code style="background: rgba(0,0,0,0.3); padding: 4px 8px; border-radius: 4px;">${matchedTicket.id}</code></p>
              <p style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.2); color: #ff6b6b; font-size: 12px;">❌ Only one entry per ticket is allowed.</p>
            </div>
          `);
        } else {
          // Mark as scanned/used
          matchedTicket.scanned = true;
          matchedTicket.used = true;
          matchedTicket.status = 'used';
          matchedTicket.firstScanTime = new Date().toISOString();
          userTickets[ticketIndex] = matchedTicket;
          localStorage.setItem('userTickets', JSON.stringify(userTickets));
          
          showScanResult(true, '✓ Entry Granted', `
            <div class="ticket-display" style="text-align: left;">
              <div style="margin-bottom: 20px;">
                <p><strong style="font-size: 14px; color: #999;">CUSTOMER</strong></p>
                <p style="font-size: 18px; font-weight: 600; margin: 5px 0;">${matchedTicket.customerName}</p>
              </div>
              
              <div style="border-top: 1px solid rgba(255,255,255,0.2); padding-top: 15px; margin-bottom: 15px;">
                <p><strong style="font-size: 14px; color: #999;">EVENT</strong></p>
                <p style="font-size: 16px; font-weight: 600; margin: 5px 0;">${matchedTicket.eventTitle || 'Raas Dandiya Event'}</p>
                <p style="color: #999; font-size: 13px; margin: 5px 0;">📅 ${new Date(matchedTicket.eventDate).toLocaleDateString('en-IN')}</p>
                <p style="color: #999; font-size: 13px; margin: 5px 0;">⏰ ${matchedTicket.eventTime || 'TBD'}</p>
              </div>
              
              <div style="border-top: 1px solid rgba(255,255,255,0.2); padding-top: 15px; margin-bottom: 15px;">
                <p><strong style="font-size: 14px; color: #999;">TICKET TYPE</strong></p>
                <p style="font-size: 14px; font-weight: 600; margin: 5px 0;">${matchedTicket.ticketType || 'Standard'}</p>
                <p style="color: #999; font-size: 12px; margin: 5px 0;">People Permitted: ${matchedTicket.peoplePermitted || 1}</p>
              </div>
              
              <div style="border-top: 1px solid rgba(255,255,255,0.2); padding-top: 15px;">
                <p><strong style="font-size: 14px; color: #999;">TICKET ID</strong></p>
                <p style="font-family: monospace; font-size: 12px; font-weight: 600; margin: 5px 0; word-break: break-all;">${matchedTicket.id}</p>
              </div>
              
              <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.2); background: rgba(16, 185, 129, 0.1); padding: 10px; border-radius: 8px;">
                <p style="color: #10b981; font-weight: 600; margin: 0;">✓ Entry Granted</p>
                <p style="font-size: 12px; color: #999; margin: 5px 0 0 0;">Scanned at ${new Date().toLocaleTimeString('en-IN')}</p>
              </div>
            </div>
          `);
        }
      } else if (matchedTicket.status === 'used') {
        showScanResult(false, '✗ Ticket Already Used', `
          <div class="ticket-display">
            <p style="color: #ff6b6b; font-weight: 600;">This ticket has been used.</p>
            <p><strong>Customer:</strong> ${matchedTicket.customerName}</p>
            <p><strong>Scanned At:</strong> ${new Date(matchedTicket.firstScanTime).toLocaleString('en-IN')}</p>
            <p><strong>Ticket ID:</strong> <code style="background: rgba(0,0,0,0.3); padding: 4px 8px; border-radius: 4px;">${matchedTicket.id}</code></p>
            <p style="margin-top: 15px; color: #ff6b6b; font-size: 12px;">Each ticket is valid for only ONE entry.</p>
          </div>
        `);
      } else {
        showScanResult(false, '✗ Inactive Ticket', `
          <div class="ticket-display">
            <p style="color: #ff6b6b;">This ticket is no longer active.</p>
            <p><strong>Status:</strong> ${matchedTicket.status}</p>
            <p><strong>Ticket ID:</strong> <code style="background: rgba(0,0,0,0.3); padding: 4px 8px; border-radius: 4px;">${matchedTicket.id}</code></p>
            <p style="margin-top: 15px; font-size: 12px; color: #999;">Contact event organizers for assistance.</p>
          </div>
        `);
      }
    } else {
      showScanResult(false, '✗ Ticket Not Found', `
        <div class="ticket-display">
          <p>This ticket ID or QR code is not registered in the system.</p>
          <p style="font-size: 12px; color: #999; margin-top: 15px;">
            <strong>Searched for:</strong> ${qrData.substring(0, 40)}${qrData.length > 40 ? '...' : ''}
          </p>
          <p style="margin-top: 15px; font-size: 12px;">Please double-check the ticket ID or QR code data and try again.</p>
        </div>
      `);
    }
    
  } catch (error) {
    showScanResult(false, '✗ Scan Error', `
      <div class="ticket-display">
        <p>Could not process the ticket information.</p>
        <p style="font-size: 12px; color: #999; margin-top: 15px;">Please try again or contact support.</p>
      </div>
    `);
    console.error('Validation error:', error);
  }
}

// ==================== SCAN RESULT ====================
function showScanResult(isValid, title, message) {
  const modal = document.getElementById('scanResultModal');
  const resultContent = document.getElementById('resultContent');
  
  if (!modal || !resultContent) {
    console.error('Result modal elements not found');
    return;
  }
  
  if (isValid) {
    resultContent.innerHTML = `
      <div class="result-success">
        <div class="result-icon success">✓</div>
        <h2>${title}</h2>
        ${message}
      </div>
    `;
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
  } else {
    resultContent.innerHTML = `
      <div class="result-error">
        <div class="result-icon error">✗</div>
        <h2>${title}</h2>
        ${message}
      </div>
    `;
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
  }
  
  modal.classList.add('active');
  modal.style.display = 'flex';
  
  // Play sound effect
  playSound(isValid ? 'success' : 'error');
}

function closeScanResult() {
  document.getElementById('scanResultModal').classList.remove('active');
  document.getElementById('scanResultModal').style.display = 'none';
}

function continueScan() {
  closeScanResult();
  
  // Clear form fields
  const ticketIdInput = document.getElementById('ticketIdInput');
  const qrCodeInput = document.getElementById('qrCodeInput');
  
  if (ticketIdInput) ticketIdInput.value = '';
  if (qrCodeInput) qrCodeInput.value = '';
  
  if (currentMode === 'camera') {
    // Resume camera scanning
    if (video && video.srcObject) {
      // Resume existing stream
      scanQRCode();
    } else {
      // Restart camera
      initCamera();
    }
  } else if (currentMode === 'manual') {
    // Focus on ticket ID field for next entry
    if (ticketIdInput) {
      ticketIdInput.focus();
    }
  }
}

// ==================== AUDIO FEEDBACK ====================
let audioContext = null;

function getAudioContext() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (err) {
      console.warn('Audio context not available:', err);
      return null;
    }
  }
  return audioContext;
}

function playSound(type) {
  try {
    const context = getAudioContext();
    if (!context) return;
    
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    
    if (type === 'success') {
      // Two ascending beeps for success
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, context.currentTime);
      oscillator.start(context.currentTime);
      oscillator.stop(context.currentTime + 0.1);
      
      oscillator.frequency.value = 1200;
      oscillator.start(context.currentTime + 0.15);
      oscillator.stop(context.currentTime + 0.25);
    } else {
      // Descending beep for error
      oscillator.frequency.value = 400;
      gainNode.gain.setValueAtTime(0.3, context.currentTime);
      oscillator.start(context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, context.currentTime + 0.2);
      oscillator.stop(context.currentTime + 0.2);
    }
  } catch (err) {
    console.warn('Could not play sound:', err);
  }
}

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', (e) => {
  // ESC to go back or close modal
  if (e.key === 'Escape') {
    const modal = document.getElementById('scanResultModal');
    if (modal && modal.classList.contains('active')) {
      closeScanResult();
    } else if (currentMode) {
      backToMode();
    }
  }
  
  // ENTER to submit manual form
  if (e.key === 'Enter' && currentMode === 'manual') {
    const qrCodeInput = document.getElementById('qrCodeInput');
    const ticketIdInput = document.getElementById('ticketIdInput');
    const form = document.getElementById('manualForm');
    
    if (form && (document.activeElement === qrCodeInput || document.activeElement === ticketIdInput)) {
      e.preventDefault();
      form.dispatchEvent(new Event('submit'));
    }
  }
});
