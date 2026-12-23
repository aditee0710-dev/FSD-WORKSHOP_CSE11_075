const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const day = d => new Date(d).toLocaleDateString('en-IN', { timeZone: 'UTC' });
let tab = 'rooms', editId = null, items = [], rooms = [], customers = [], filter = '';

const fields = {
  rooms: [['roomNumber', 'Room number'], ['roomType', 'Room type', ['Single', 'Double', 'Deluxe']],
    ['pricePerNight', 'Price per night (₹)', 'number'], ['capacity', 'Capacity', 'number'],
    ['amenities', 'Amenities (comma separated)'], ['status', 'Status', ['Available', 'Maintenance']]],
  customers: [['customerName', 'Name'], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel'],
    ['address', 'Address'], ['idProofType', 'ID proof', ['Aadhaar', 'Passport', 'Driving License']]]
};

async function api(path, method = 'GET', body) {
  const res = await fetch('/api/' + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
const say = (text, bad) => { $('#msg').textContent = text; $('#msg').className = bad ? 'err' : ''; };

function input([name, label, type = 'text']) {
  const control = Array.isArray(type)
    ? `<select name="${name}">${type.map(o => `<option>${o}</option>`).join('')}</select>`
    : `<input name="${name}" type="${type}" ${type === 'number' ? `min="${name === 'capacity' ? 1 : 0}"` : ''} ${name === 'amenities' ? '' : 'required'}>`;
  return `<label>${label}${control}</label>`;
}
const options = (list, text) => '<option value="">Select</option>' + list.map(x => `<option value="${x._id}">${esc(text(x))}</option>`).join('');

function drawForm() {
  editId = null;
  const one = { rooms: 'room', customers: 'customer', bookings: 'booking' }[tab];
  $('#formTitle').textContent = (tab === 'customers' ? 'Register ' : 'Add ') + one;
  $('#form').innerHTML = (tab !== 'bookings' ? fields[tab].map(input).join('') :
    `<label>Customer<select name="customerId" required>${options(customers, c => `${c.customerName} (${c.phone})`)}</select></label>
     <label>Room<select name="roomId" required>${options(rooms.filter(r => r.status === 'Available'), r => `${r.roomNumber}, ${r.roomType}, ₹${r.pricePerNight}, max ${r.capacity}`)}</select></label>`
    + input(['checkInDate', 'Check-in', 'date']) + input(['checkOutDate', 'Check-out', 'date']) + input(['numberOfGuests', 'Guests', 'number'])
    + '<p id="total"></p>')
    + '<button>Save</button> <button type="button" class="alt" data-act="reset">Clear</button>';
}

function card(x) {
  const actions = `<button class="alt" data-act="edit" data-id="${x._id}">Edit</button><button class="del" data-act="delete" data-id="${x._id}">Delete</button>`;
  if (tab === 'rooms') return `<article class="${x.status === 'Available' ? '' : 'off'}"><div class="num">${esc(x.roomNumber)}</div>
    <p>${esc(x.roomType)}, ${x.capacity} guest(s)</p><p>₹${x.pricePerNight} per night</p><p>${esc(x.amenities.join(', '))}</p><p>${x.status}</p>${actions}</article>`;
  if (tab === 'customers') return `<article><div class="num">${esc(x.customerName)}</div><p>${esc(x.email)}</p><p>${esc(x.phone)}</p>
    <p>${esc(x.address)}</p><p>${x.idProofType}</p>${actions}</article>`;
  const on = x.bookingStatus === 'Confirmed';
  return `<article class="${on ? '' : 'off'}"><div class="num">Room ${esc(x.roomId?.roomNumber ?? 'deleted')}</div>
    <p>${esc(x.customerId?.customerName ?? 'Deleted customer')}</p><p>${day(x.checkInDate)} to ${day(x.checkOutDate)}</p>
    <p>${x.numberOfGuests} guest(s), ₹${x.totalAmount}</p><p>${x.bookingStatus}</p>
    ${on ? `<button class="del" data-act="cancel" data-id="${x._id}">Cancel booking</button>` : ''}</article>`;
}

async function load() {
  try {
    if (tab === 'bookings') {
      [{ rooms }, { customers }] = await Promise.all([api('rooms'), api('customers')]);
      if (!customers.some(c => c._id === filter)) filter = '';
      items = (await api(filter ? 'bookings/customer/' + filter : 'bookings')).bookings;
    } else items = (await api(tab))[tab];
    drawForm();
    $('#tools').innerHTML = tab === 'bookings' ? `<label>Show bookings for<select id="filter">${options(customers, c => c.customerName).replace('Select', 'All customers')}</select></label>` : '';
    if ($('#filter')) $('#filter').value = filter;
    $('#list').innerHTML = items.map(card).join('') || '<p>Nothing here yet. Use the form to add one.</p>';
  } catch (e) { say(e.message, true); }
}

function show(name) {
  tab = name; say(''); $('#list').innerHTML = 'Loading…'; $('#form').innerHTML = ''; $('#tools').innerHTML = '';
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  load();
}

$('#form').onsubmit = async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  if (tab === 'rooms') body.amenities = body.amenities.split(',').map(s => s.trim()).filter(Boolean);
  try {
    const r = await api(editId ? `${tab}/${editId}` : tab, editId ? 'PUT' : 'POST', body);
    say(r.message); await load();
  } catch (err) { say(err.message, true); }
};

$('#form').oninput = () => {
  if (tab !== 'bookings') return;
  const f = $('#form').elements;
  const room = rooms.find(r => r._id === f.roomId.value);
  const nights = (new Date(f.checkOutDate.value) - new Date(f.checkInDate.value)) / 864e5;
  $('#total').textContent = room && nights > 0 ? `${nights} night(s), total ₹${nights * room.pricePerNight}` : '';
};

$('#tools').onchange = e => { filter = e.target.value; load(); };

document.onclick = async e => {
  const { tab: next, act, id } = e.target.dataset;
  if (next) return show(next);
  if (act === 'reset') return drawForm();
  if (act === 'edit') {
    drawForm(); editId = id;
    const item = items.find(x => x._id === id);
    for (const [name] of fields[tab]) $('#form').elements[name].value = item[name];
    $('#formTitle').textContent = 'Edit ' + (item.roomNumber || item.customerName);
    return $('#form').scrollIntoView();
  }
  if (act !== 'delete' && act !== 'cancel') return;
  // second click confirms
  if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Click again to confirm'; return; }
  try {
    const r = act === 'cancel' ? await api(`bookings/${id}/cancel`, 'PUT') : await api(`${tab}/${id}`, 'DELETE');
    say(r.message); await load();
  } catch (err) { say(err.message, true); }
};

show('rooms');
