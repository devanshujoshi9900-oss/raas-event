// ============================================
// Admin Portal - Event Management
// ============================================

// Admin State
let adminEvents = JSON.parse(localStorage.getItem('allEvents')) || [];
let currentTicketTypes = [];
let bannerBase64 = null;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  initializeAdmin();
});

function initializeAdmin() {
  if (!localStorage.getItem('adminLoggedIn')) {
    showAdminLogin();
  } else {
    loadAdminEvents();
    updateAnalytics();
  }
}

// ==================== AUTHENTICATION ====================
function showAdminLogin() {
  const adminPanel = document.querySelector('.admin-container');
  if (!adminPanel) return;
  
  adminPanel.innerHTML = `
    <div class="admin-login-container">
      <div class="login-card">
        <h2>Admin Portal</h2>
        <p>Enter your credentials to continue</p>
        
        <form onsubmit="handleAdminLogin(event)">
          <div class="form-group">
            <label>Admin ID</label>
            <input type="text" id="adminId" placeholder="admin" required>
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="adminPassword" placeholder="password" required>
          </div>
          
          <button type="submit" class="btn btn-primary btn-lg">Login</button>
        </form>
      </div>
    </div>
  `;
}

function handleAdminLogin(event) {
  event.preventDefault();
  const adminId = document.getElementById('adminId').value;
  const password = document.getElementById('adminPassword').value;
  
  if (adminId === 'admin' && password === 'admin123') {
    localStorage.setItem('adminLoggedIn', 'true');
    location.reload();
  } else {
    alert('Invalid credentials. Use admin / admin123');
  }
}

function logoutAdmin() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('adminLoggedIn');
    location.reload();
  }
}

// ==================== TAB SWITCHING ====================
function switchAdminTab(tabName) {
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  
  const selectedTab = document.getElementById(`${tabName}-tab`);
  if (selectedTab) {
    selectedTab.classList.add('active');
    
    if (tabName === 'events') {
      loadAdminEvents();
    } else if (tabName === 'create') {
      initializeCreateForm();
    } else if (tabName === 'analytics') {
      updateAnalytics();
    }
  }
}

// ==================== LOAD & DISPLAY EVENTS ====================
function loadAdminEvents() {
  adminEvents = JSON.parse(localStorage.getItem('allEvents')) || [];
  const container = document.getElementById('adminEventsList');
  if (!container) return;
  
  if (adminEvents.length === 0) {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-muted);">No events created yet!</div>';
    return;
  }
  
  container.innerHTML = adminEvents.map(event => `
    <div class="glass-card" style="padding: var(--space-lg);">
      <div style="display: flex; gap: var(--space-lg); margin-bottom: var(--space-lg);">
        <img src="${event.image}" alt="${event.title}" style="width: 100px; height: 100px; border-radius: var(--radius-lg); object-fit: cover;">
        <div style="flex: 1;">
          <h3>${event.title}</h3>
          <p style="color: var(--text-muted); font-size: 0.875rem;">📅 ${new Date(event.date).toLocaleDateString('en-IN')}</p>
          <p style="color: var(--text-muted); font-size: 0.875rem;">📍 ${event.venue?.name || 'TBD'}</p>
        </div>
      </div>
      <div style="display: flex; gap: var(--space-md);">
        <button class="btn btn-secondary btn-sm" onclick="editEvent('${event.id}')">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteEvent('${event.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function deleteEvent(eventId) {
  if (confirm('Delete this event?')) {
    adminEvents = adminEvents.filter(e => e.id !== eventId);
    localStorage.setItem('allEvents', JSON.stringify(adminEvents));
    loadAdminEvents();
    showToast('success', 'Event Deleted', 'Event removed');
  }
}

// ==================== CREATE EVENT FORM ====================
function initializeCreateForm() {
  currentTicketTypes = [];
  bannerBase64 = null;
  
  const form = document.getElementById('createEventForm');
  if (form) {
    form.reset();
    form.dataset.editingId = '';
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = 'Create Event';
  }
  
  const bannerText = document.getElementById('bannerText');
  if (bannerText) bannerText.textContent = 'Click to upload banner image';
  
  const bannerPreview = document.getElementById('bannerPreview');
  if (bannerPreview) bannerPreview.style.display = 'none';
  
  const ticketsContainer = document.getElementById('ticketsContainer');
  if (ticketsContainer) ticketsContainer.innerHTML = '';
}

// ==================== FORM SUBMISSION - MAIN HANDLER ====================
function handleCreateEvent(event) {
  event.preventDefault();
  console.log('Create event form submitted');
  
  // Validate and save ticket types
  if (!saveTicketTypes()) {
    alert('Please add at least one ticket type');
    return;
  }
  
  // Get form values
  const title = document.getElementById('eventTitle').value?.trim();
  const category = document.getElementById('eventCategory').value;
  const date = document.getElementById('eventDate').value;
  const time = document.getElementById('eventTime').value;
  const location = document.getElementById('eventLocation').value?.trim();
  const description = document.getElementById('eventDescription').value?.trim();
  const isFeatured = document.getElementById('isFeatured')?.checked || false;
  
  // Validate all fields
  if (!title || !category || !date || !time || !location || !description) {
    alert('Please fill all required fields');
    return;
  }
  
  if (!bannerBase64) {
    alert('Please upload an event banner image');
    return;
  }
  
  // Validate future date
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (selectedDate < today) {
    alert('Please select a future date');
    return;
  }
  
  // Venue info
  const venueType = document.getElementById('venueType')?.value || 'tbd';
  const venueName = document.getElementById('venueName')?.value?.trim() || '';
  const venueAddress = document.getElementById('venueAddress')?.value?.trim() || '';
  
  let venue = { name: 'Venue TBD', type: 'tbd' };
  if (venueType === 'decided') {
    if (!venueName) {
      alert('Please enter venue name');
      return;
    }
    venue = { name: venueName, address: venueAddress, type: 'decided' };
  }
  
  // Create event
  const newEvent = {
    id: 'EVT' + Date.now() + Math.random().toString(36).substr(2, 9),
    title,
    category,
    date,
    time,
    location,
    description,
    image: bannerBase64,
    venue,
    ticketTypes: currentTicketTypes,
    featured: isFeatured,
    createdAt: new Date().toISOString(),
    basePrice: Math.min(...currentTicketTypes.map(t => t.price))
  };
  
  // Save event
  adminEvents.push(newEvent);
  localStorage.setItem('allEvents', JSON.stringify(adminEvents));
  
  showToast('success', 'Event Created!', title + ' added successfully');
  
  // Reset and navigate
  initializeCreateForm();
  setTimeout(() => switchAdminTab('events'), 300);
}

// ==================== TICKET TYPES ====================
function addTicketType() {
  const container = document.getElementById('ticketsContainer');
  if (!container) return;
  
  const id = 'ticket-' + Date.now() + '-' + Math.random();
  const html = `
    <div class="ticket-form-group" id="${id}" style="background: var(--bg-tertiary); padding: var(--space-lg); border-radius: var(--radius-lg); margin-bottom: var(--space-md);">
      <div class="form-row">
        <div class="form-group">
          <label>Ticket Category *</label>
          <select class="ticket-category" onchange="togglePeoplePermitted(this)" required>
            <option value="">Select Category</option>
            <option value="Single Pass">Single Pass (1 person)</option>
            <option value="Couple Pass">Couple Pass (2 people)</option>
            <option value="Group of 5">Group of 5 (5 people)</option>
            <option value="Group of 10">Group of 10 (10 people)</option>
            <option value="Group of 20">Group of 20 (20 people)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Price (₹) *</label>
          <input type="number" placeholder="500" min="0" class="ticket-price" required>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>People Permitted *</label>
          <input type="number" placeholder="1" min="1" class="ticket-people-permitted" value="1" required>
        </div>
        <div class="form-group">
          <label>Description</label>
          <input type="text" placeholder="e.g., Entry pass" class="ticket-desc">
        </div>
      </div>
      <button type="button" class="btn btn-danger btn-sm" onclick="removeTicketType('${id}')">Remove</button>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', html);
}

function togglePeoplePermitted(selectElement) {
  const ticketGroup = selectElement.closest('.ticket-form-group');
  const peoplePermittedInput = ticketGroup.querySelector('.ticket-people-permitted');
  const category = selectElement.value;
  
  // Auto-set people permitted based on category
  const categoryPeopleMap = {
    'Single Pass': 1,
    'Couple Pass': 2,
    'Group of 5': 5,
    'Group of 10': 10,
    'Group of 20': 20
  };
  
  if (categoryPeopleMap[category]) {
    peoplePermittedInput.value = categoryPeopleMap[category];
  }
}

function removeTicketType(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function saveTicketTypes() {
  currentTicketTypes = [];
  const groups = document.querySelectorAll('.ticket-form-group');
  
  groups.forEach(group => {
    const category = group.querySelector('.ticket-category')?.value?.trim();
    const price = parseFloat(group.querySelector('.ticket-price')?.value || 0);
    const peoplePermitted = parseInt(group.querySelector('.ticket-people-permitted')?.value || 1);
    const desc = group.querySelector('.ticket-desc')?.value?.trim() || '';
    
    if (category && price > 0) {
      currentTicketTypes.push({
        id: 'type-' + Date.now() + Math.random().toString(36).substr(2, 5),
        name: category,
        category: category,
        price,
        peoplePermitted,
        description: desc,
        maxUses: peoplePermitted
      });
    }
  });
  
  return currentTicketTypes.length > 0;
}

// ==================== BANNER UPLOAD ====================
function handleBannerUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    bannerBase64 = e.target.result;
    const img = document.getElementById('bannerImg');
    if (img) img.src = bannerBase64;
    const preview = document.getElementById('bannerPreview');
    if (preview) preview.style.display = 'block';
    const text = document.getElementById('bannerText');
    if (text) text.style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function removeBanner() {
  bannerBase64 = null;
  const input = document.getElementById('bannerInput');
  if (input) input.value = '';
  const preview = document.getElementById('bannerPreview');
  if (preview) preview.style.display = 'none';
  const text = document.getElementById('bannerText');
  if (text) text.style.display = 'block';
}

// ==================== VENUE ====================
function updateVenueOptions() {
  const type = document.getElementById('venueType')?.value;
  const section = document.getElementById('manualVenueSection');
  if (section) {
    section.style.display = type === 'decided' ? 'block' : 'none';
  }
}

// ==================== ANALYTICS ====================
function updateAnalytics() {
  updateAnalyticsCard('totalEvents', adminEvents.length);
  updateAnalyticsCard('totalRevenue', calculateTotalRevenue());
  updateAnalyticsCard('totalTickets', calculateTotalTickets());
}

function updateAnalyticsCard(id, value) {
  const card = document.getElementById(id);
  if (card) {
    if (id === 'totalRevenue') {
      card.textContent = '₹' + value.toLocaleString('en-IN');
    } else {
      card.textContent = value;
    }
  }
}

function calculateTotalRevenue() {
  return adminEvents.reduce((sum, e) => sum + (e.basePrice * 10), 0);
}

function calculateTotalTickets() {
  return adminEvents.reduce((sum, e) => sum + e.ticketTypes.length, 0);
}

// ==================== EDIT EVENT ====================
function editEvent(eventId) {
  const event = adminEvents.find(e => e.id === eventId);
  if (!event) return;
  
  // Fill form
  document.getElementById('eventTitle').value = event.title;
  document.getElementById('eventCategory').value = event.category;
  document.getElementById('eventDate').value = event.date;
  document.getElementById('eventTime').value = event.time;
  document.getElementById('eventLocation').value = event.location;
  document.getElementById('eventDescription').value = event.description;
  document.getElementById('isFeatured').checked = event.featured;
  
  // Banner
  if (event.image) {
    bannerBase64 = event.image;
    const img = document.getElementById('bannerImg');
    if (img) img.src = event.image;
    const preview = document.getElementById('bannerPreview');
    if (preview) preview.style.display = 'block';
    const text = document.getElementById('bannerText');
    if (text) text.style.display = 'none';
  }
  
  // Venue
  if (event.venue?.type === 'decided') {
    document.getElementById('venueType').value = 'decided';
    document.getElementById('venueName').value = event.venue.name || '';
    document.getElementById('venueAddress').value = event.venue.address || '';
  } else {
    document.getElementById('venueType').value = 'tbd';
  }
  updateVenueOptions();
  
  // Tickets
  const container = document.getElementById('ticketsContainer');
  container.innerHTML = '';
  event.ticketTypes.forEach(type => {
    const id = 'ticket-' + type.id;
    const html = `
      <div class="ticket-form-group" id="${id}" style="background: var(--bg-tertiary); padding: var(--space-lg); border-radius: var(--radius-lg); margin-bottom: var(--space-md);">
        <div class="form-row">
          <div class="form-group">
            <label>Ticket Category *</label>
            <select class="ticket-category" onchange="togglePeoplePermitted(this)" required>
              <option value="">Select Category</option>
              <option value="Single Pass" ${type.name === 'Single Pass' ? 'selected' : ''}>Single Pass (1 person)</option>
              <option value="Couple Pass" ${type.name === 'Couple Pass' ? 'selected' : ''}>Couple Pass (2 people)</option>
              <option value="Group of 5" ${type.name === 'Group of 5' ? 'selected' : ''}>Group of 5 (5 people)</option>
              <option value="Group of 10" ${type.name === 'Group of 10' ? 'selected' : ''}>Group of 10 (10 people)</option>
              <option value="Group of 20" ${type.name === 'Group of 20' ? 'selected' : ''}>Group of 20 (20 people)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Price (₹) *</label>
            <input type="number" value="${type.price}" min="0" class="ticket-price" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>People Permitted *</label>
            <input type="number" value="${type.peoplePermitted || 1}" min="1" class="ticket-people-permitted" required>
          </div>
          <div class="form-group">
            <label>Description</label>
            <input type="text" value="${type.description || ''}" class="ticket-desc">
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" onclick="removeTicketType('${id}')">Remove</button>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', html);
  });
  
  // Update button
  const btn = document.querySelector('#createEventForm button[type="submit"]');
  if (btn) btn.textContent = 'Update Event';
  
  document.getElementById('createEventForm').dataset.editingId = eventId;
  switchAdminTab('create');
}

// ==================== UTILITIES ====================
function closeTicketModal() {
  const modal = document.getElementById('ticketModal');
  if (modal) modal.style.display = 'none';
}

function downloadTicket() {
  alert('Ticket download feature is available in user dashboard');
}

function showToast(type, title, message) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<strong>${title}</strong><p>${message}</p>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

console.log('✓ Admin Portal Ready');
