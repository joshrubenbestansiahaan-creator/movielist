// ========== AUTH ==========
const DEFAULT_USERS = [{ username: 'admin', password: '1234', name: 'Admin' }];

function getUsers() {
  const data = localStorage.getItem('cinelist_users');
  return data ? JSON.parse(data) : DEFAULT_USERS;
}
function saveUsers(users) {
  localStorage.setItem('cinelist_users', JSON.stringify(users));
}
function getSession() {
  const s = localStorage.getItem('cinelist_session');
  return s ? JSON.parse(s) : null;
}
function setSession(user) {
  localStorage.setItem('cinelist_session', JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem('cinelist_session');
}

function showTab(tab) {
  document.getElementById('formLogin').style.display    = tab === 'login'    ? '' : 'none';
  document.getElementById('formRegister').style.display = tab === 'register' ? '' : 'none';
  document.getElementById('tabLogin').classList.toggle('active',    tab === 'login');
  document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
}

function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (inp.type === 'password') { inp.type = 'text';     btn.textContent = '🙈'; }
  else                         { inp.type = 'password'; btn.textContent = '👁';  }
}

function doLogin() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const remember = document.getElementById('rememberMe').checked;
  if (!username || !password) { showLoginError('Please fill in all fields.'); return; }
  const users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) { shakeCard(); showLoginError('Invalid username or password.'); return; }
  if (remember) setSession(user);
  launchApp(user);
}

function doRegister() {
  const name     = document.getElementById('regName').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  if (!name || !username || !password) { showLoginError('Please fill in all fields.'); return; }
  if (password.length < 6) { showLoginError('Password must be at least 6 characters.'); return; }
  const users = getUsers();
  if (users.find(u => u.username === username)) { showLoginError('Username already taken.'); return; }
  const newUser = { username, password, name };
  users.push(newUser);
  saveUsers(users);
  setSession(newUser);
  launchApp(newUser);
}

function launchApp(user) {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appWrapper').style.display  = '';
  document.getElementById('sidebarUserName').textContent = user.name || user.username;
  document.getElementById('sidebarAvatar').textContent   = (user.name || user.username)[0].toUpperCase();
  const key = 'cinelist_movies_' + user.username;
  const data = localStorage.getItem(key);
  movies = data ? JSON.parse(data) : getSampleMovies();
  if (!data) localStorage.setItem(key, JSON.stringify(movies));
  window._userMoviesKey = key;
  renderAll();
}

function doLogout() {
  clearSession();
  location.reload();
}

function showLoginError(msg) {
  showToast('⚠️ ' + msg);
}
function shakeCard() {
  const card = document.getElementById('loginCard');
  card.style.animation = 'none';
  card.offsetHeight;
  card.style.animation = 'shake 0.4s ease';
  setTimeout(() => card.style.animation = '', 500);
}

// ========== TRENDING DATA (hardcoded) ==========
const TRENDING = [
  {
    rank: 1,
    title: "The Shawshank Redemption",
    genre: "Drama",
    year: 1994,
    score: 9.3,
    videoId: "PLl99DlL6b4",
    desc: "Two imprisoned men bond over years, finding solace and eventual redemption.",
  },
  {
    rank: 2,
    title: "The Godfather",
    genre: "Drama",
    year: 1972,
    score: 9.2,
    videoId: "UaVTIH8mujA",
    desc: "The aging patriarch of an organized crime dynasty transfers control to his son.",
  },
  {
    rank: 3,
    title: "The Dark Knight",
    genre: "Action",
    year: 2008,
    score: 9.0,
    videoId: "EXeTwQWrcwY",
    desc: "Batman faces the Joker, a criminal mastermind who wreaks havoc on Gotham City.",
  },
  {
    rank: 4,
    title: "Schindlers List",
    genre: "Drama",
    year: 1993,
    score: 8.9,
    videoId: "gG22XNhtnoY",
    desc: "In German-occupied Poland, a businessman saves Jews by employing them in his factory.",
  },
  {
    rank: 5,
    title: "Interstellar",
    genre: "Sci-Fi",
    year: 2014,
    score: 8.7,
    videoId: "zSWdZVtXT7E",
    desc: "A team of explorers travel through a wormhole in space to ensure humanity survival.",
  },
  {
    rank: 6,
    title: "Parasite",
    genre: "Thriller",
    year: 2019,
    score: 8.5,
    videoId: "isOGD_7hNIY",
    desc: "A poor family schemes to become employed by a wealthy household — with consequences.",
  },
  {
    rank: 7,
    title: "Spirited Away",
    genre: "Animation",
    year: 2001,
    score: 8.6,
    videoId: "GAp2_0JJskk",
    desc: "A young girl enters a magical world of spirits and must work to rescue her parents.",
  },
  {
    rank: 8,
    title: "Inception",
    genre: "Sci-Fi",
    year: 2010,
    score: 8.8,
    videoId: "YoHD9XEInc0",
    desc: "A thief who steals secrets through dreams is given a chance to have his past erased.",
  },
  {
    rank: 9,
    title: "The Matrix",
    genre: "Sci-Fi",
    year: 1999,
    score: 8.7,
    videoId: "vKQi3bBA1y8",
    desc: "A hacker discovers the world is a simulation and joins a rebellion against machines.",
  },
  {
    rank: 10,
    title: "Forrest Gump",
    genre: "Drama",
    year: 1994,
    score: 8.8,
    videoId: "bLvqoHBptjg",
    desc: "The story of a slow-witted but kind-hearted man from Alabama and his extraordinary life.",
  },
];

// ========== STATE ==========
let movies = [];
let editingId = null;
let deleteTargetId = null;
let currentPage = "home";

// ========== LOCAL STORAGE ==========
function saveToStorage() {
  localStorage.setItem("cinelist_movies", JSON.stringify(movies));
}
function loadFromStorage() {
  const data = localStorage.getItem("cinelist_movies");
  movies = data ? JSON.parse(data) : [];
}

// ========== INIT ==========
document.addEventListener("DOMContentLoaded", () => {
  loadFromStorage();
  if (movies.length === 0) {
    movies = [
      {
        id: Date.now() + 1,
        title: "Interstellar",
        genre: "Sci-Fi",
        year: 2014,
        rating: 10,
        notes: "Mind-bending and deeply emotional masterpiece.",
      },
      {
        id: Date.now() + 2,
        title: "The Dark Knight",
        genre: "Action",
        year: 2008,
        rating: 10,
        notes: "Heath Ledger's Joker is legendary.",
      },
      {
        id: Date.now() + 3,
        title: "Parasite",
        genre: "Thriller",
        year: 2019,
        rating: 9,
        notes: "Best picture winner. Stunning from start to finish.",
      },
      {
        id: Date.now() + 4,
        title: "Spirited Away",
        genre: "Animation",
        year: 2001,
        rating: 9,
        notes: "Studio Ghibli's finest. Pure magic.",
      },
    ];
    saveToStorage();
  }
  renderAll();
});

function renderAll() {
  renderTrending();
  renderMovies();
  renderMovies2();
  document.getElementById("totalCount").textContent = movies.length;
  document.getElementById("collectionSubtitle").textContent =
    `${movies.length} film${movies.length !== 1 ? "s" : ""} saved`;
}

// ========== PAGE SWITCHING ==========
function switchPage(name) {
  // hide all pages
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document
    .querySelectorAll(".sidebar-item")
    .forEach((b) => b.classList.remove("active"));

  document.getElementById("page-" + name).classList.add("active");
  const navBtn = document.getElementById("nav-" + name);
  if (navBtn) navBtn.classList.add("active");
  currentPage = name;

  // close sidebar on mobile
  closeSidebarMobile();

  // scroll to top
  window.scrollTo(0, 0);

  if (name === "collection") renderMovies2();
  if (name === "trending") renderTrendingFull();
}

// ========== SIDEBAR MOBILE ==========
function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  sidebar.classList.toggle("open");
  overlay.classList.toggle("active");
}
function closeSidebarMobile() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("active");
}

// ========== RENDER TRENDING (horizontal scroll) ==========
function renderTrending() {
  const container = document.getElementById("trendingPreview");
  if (!container) return;
  container.innerHTML = TRENDING.map(
    (t) => `
    <div class="trend-card-small">
      <div class="card-bar ${getBarClass(t.genre)}"></div>
      <div class="trend-rank">${t.rank}</div>
      <div class="trend-card-body">
        <div class="card-genre-year">
          <span class="card-genre">${t.genre}</span>
          <span class="card-year">${t.year}</span>
        </div>
        <div class="card-title">${escHtml(t.title)}</div>
        <div class="trend-score">★ ${t.score}/10</div>
      </div>
    </div>
  `,
  ).join("");
}

// ========== RENDER TRENDING FULL LIST ==========
function renderTrendingFull() {
  const container = document.getElementById("trendingFull");
  if (!container) return;

  container.innerHTML = TRENDING.map(
    (t, i) => `
    <div id="full-trend-${t.rank}" class="trend-row" 
         onclick="putarVideo('full-trend-${t.rank}', '${t.videoId}', '${escHtml(t.title)}', '${escHtml(t.desc)}', ${t.year}, ${t.score}, '${t.genre}')" 
         style="animation-delay: ${i * 0.05}s; cursor: pointer;">
         
      <div class="trend-row-rank ${t.rank <= 3 ? "top3" : ""}">${t.rank}</div>
      <div class="trend-row-bar ${getBarClass(t.genre)}"></div>
      <div class="trend-row-info">
        <div class="trend-row-title">${escHtml(t.title)}</div>
        <div class="trend-row-meta">
          <span class="trend-row-genre">${t.genre}</span>
          <span class="trend-row-year">${t.year}</span>
        </div>
        <div class="trend-row-desc">${escHtml(t.desc)}</div>
      </div>
      <div class="trend-row-score">
        <div class="trend-score-big">${t.score}</div>
        <span class="trend-score-label">IMDb</span>
      </div>
    </div>
  `,
  ).join("");
}

// ========== RENDER MY COLLECTION (home page) ==========
function renderMovies() {
  const search = (
    document.getElementById("searchInput")?.value || ""
  ).toLowerCase();
  const genre = document.getElementById("genreFilter")?.value || "";
  const minRate = parseInt(
    document.getElementById("ratingFilter")?.value || "0",
  );
  const sort = document.getElementById("sortFilter")?.value || "newest";

  let filtered = movies.filter((m) => {
    const matchSearch =
      m.title.toLowerCase().includes(search) ||
      m.genre.toLowerCase().includes(search) ||
      String(m.year).includes(search);
    const matchGenre = genre ? m.genre === genre : true;
    const matchRating = m.rating >= minRate;
    return matchSearch && matchGenre && matchRating;
  });

  applySort(filtered, sort);

  const grid = document.getElementById("movieGrid");
  const empty = document.getElementById("emptyState");
  document.getElementById("totalCount").textContent = movies.length;

  if (!grid) return;
  if (filtered.length === 0) {
    grid.innerHTML = "";
    if (empty) empty.style.display = "block";
    return;
  }
  if (empty) empty.style.display = "none";
  grid.innerHTML = filtered.map((m, i) => buildCard(m, i)).join("");
}

// ========== RENDER MY COLLECTION (collection page) ==========
function renderMovies2() {
  const search = (
    document.getElementById("searchInput2")?.value || ""
  ).toLowerCase();
  const minRate = parseInt(
    document.getElementById("ratingFilter2")?.value || "0",
  );
  const sort = document.getElementById("sortFilter2")?.value || "rating";

  let filtered = movies.filter((m) => {
    const matchSearch =
      m.title.toLowerCase().includes(search) ||
      m.genre.toLowerCase().includes(search);
    const matchRating = m.rating >= minRate;
    return matchSearch && matchRating;
  });

  applySort(filtered, sort);

  const grid = document.getElementById("movieGrid2");
  const empty = document.getElementById("emptyState2");
  const sub = document.getElementById("collectionSubtitle");

  if (sub)
    sub.textContent = `${movies.length} film${movies.length !== 1 ? "s" : ""} saved`;
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML = "";
    if (empty) empty.style.display = "block";
    return;
  }
  if (empty) empty.style.display = "none";
  grid.innerHTML = filtered.map((m, i) => buildCard(m, i)).join("");
}

function applySort(arr, sort) {
  if (sort === "newest") arr.sort((a, b) => b.year - a.year);
  if (sort === "oldest") arr.sort((a, b) => a.year - b.year);
  if (sort === "rating") arr.sort((a, b) => b.rating - a.rating);
  if (sort === "title") arr.sort((a, b) => a.title.localeCompare(b.title));
}

// ========== BUILD CARD ==========
function buildCard(m, index) {
  const delay = Math.min(index * 0.05, 0.3);
  return `
    <article class="movie-card" style="animation-delay:${delay}s">
      <div class="card-bar ${getBarClass(m.genre)}"></div>
      <div class="card-body">
        <div class="card-genre-year">
          <span class="card-genre">${escHtml(m.genre) || "Unknown"}</span>
          <span class="card-year">${m.year}</span>
        </div>
        <h2 class="card-title">${escHtml(m.title)}</h2>
        <div class="card-rating">
          <div class="rating-stars">${buildStars(m.rating)}</div>
          <span class="rating-number">${m.rating}/10</span>
        </div>
        ${m.notes ? `<p class="card-notes">${escHtml(m.notes)}</p>` : ""}
      </div>
      <div class="card-footer">
        <button class="btn-edit" onclick="openEditModal(${m.id})">✎ Edit</button>
        <button class="btn-delete" onclick="askDelete(${m.id})">✕ Delete</button>
      </div>
    </article>
  `;
}

function buildStars(rating) {
  let html = "";
  for (let i = 1; i <= 10; i++)
    html += `<span class="star${i <= rating ? " lit" : ""}">★</span>`;
  return html;
}

function getBarClass(genre) {
  const map = {
    Action: "bar-action",
    Comedy: "bar-comedy",
    Drama: "bar-drama",
    Horror: "bar-horror",
    Romance: "bar-romance",
    "Sci-Fi": "bar-scifi",
    Thriller: "bar-thriller",
    Animation: "bar-animation",
    Documentary: "bar-documentary",
    Fantasy: "bar-fantasy",
  };
  return map[genre] || "bar-default";
}

function escHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ========== MODAL ==========
function openModal() {
  editingId = null;
  closeSidebarMobile();
  document.getElementById("modalTitle").textContent = "Add Film";
  document.getElementById("inputTitle").value = "";
  document.getElementById("inputGenre").value = "";
  document.getElementById("inputYear").value = new Date().getFullYear();
  document.getElementById("inputRating").value = 5;
  document.getElementById("inputNotes").value = "";
  updateRatingDisplay(5);
  document.getElementById("modalOverlay").classList.add("active");
  setTimeout(() => document.getElementById("inputTitle").focus(), 300);
}

function openEditModal(id) {
  const movie = movies.find((m) => m.id === id);
  if (!movie) return;
  editingId = id;
  document.getElementById("modalTitle").textContent = "Edit Film";
  document.getElementById("inputTitle").value = movie.title;
  document.getElementById("inputGenre").value = movie.genre;
  document.getElementById("inputYear").value = movie.year;
  document.getElementById("inputRating").value = movie.rating;
  document.getElementById("inputNotes").value = movie.notes || "";
  updateRatingDisplay(movie.rating);
  document.getElementById("modalOverlay").classList.add("active");
  setTimeout(() => document.getElementById("inputTitle").focus(), 300);
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("active");
}
function closeModalOutside(e) {
  if (e.target === document.getElementById("modalOverlay")) closeModal();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    cancelDelete();
  }
});

// ========== SAVE ==========
function saveMovie() {
  const title = document.getElementById("inputTitle").value.trim();
  const genre = document.getElementById("inputGenre").value;
  const year = parseInt(document.getElementById("inputYear").value);
  const rating = parseInt(document.getElementById("inputRating").value);
  const notes = document.getElementById("inputNotes").value.trim();

  if (!title) {
    shake(document.getElementById("inputTitle"));
    showToast("⚠️ Please enter a film title.");
    return;
  }
  if (!genre) {
    shake(document.getElementById("inputGenre"));
    showToast("⚠️ Please select a genre.");
    return;
  }
  if (!year || year < 1900 || year > 2099) {
    shake(document.getElementById("inputYear"));
    showToast("⚠️ Please enter a valid year.");
    return;
  }

  if (editingId !== null) {
    const idx = movies.findIndex((m) => m.id === editingId);
    if (idx !== -1)
      movies[idx] = { ...movies[idx], title, genre, year, rating, notes };
    showToast("✅ Film updated!");
  } else {
    movies.unshift({ id: Date.now(), title, genre, year, rating, notes });
    showToast("🎬 Film added!");
  }

  saveToStorage();
  closeModal();
  renderAll();
}

function addToFavorite(title, genre, year, rating) {
  // Cek apakah film sudah ada di koleksi agar tidak double
  const isExist = movies.some((m) => m.title === title);

  if (isExist) {
    showToast("⚠️ Film sudah ada di koleksi!");
    return;
  }

  // Tambahkan ke array movies
  const newMovie = {
    id: Date.now(),
    title: title,
    genre: genre,
    year: year,
    rating: rating,
    notes: "Ditambahkan dari Trending",
  };

  movies.unshift(newMovie);
  saveToStorage(); // Simpan ke LocalStorage
  renderAll(); // Update tampilan di semua halaman
  showToast("🎬 Berhasil ditambah ke My Collection!");
}

// ========== DELETE ==========
function askDelete(id) {
  deleteTargetId = id;
  document.getElementById("confirmOverlay").classList.add("active");
}
function cancelDelete() {
  deleteTargetId = null;
  document.getElementById("confirmOverlay").classList.remove("active");
}
function confirmDelete() {
  movies = movies.filter((m) => m.id !== deleteTargetId);
  saveToStorage();
  renderAll();
  cancelDelete();
  showToast("🗑️ Film removed.");
}

// ========== HELPERS ==========
function updateRatingDisplay(val) {
  document.getElementById("ratingDisplay").textContent = `${val}/10`;
}
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}
function shake(el) {
  el.style.animation = "none";
  el.offsetHeight;
  el.style.animation = "shake 0.4s ease";
  setTimeout(() => (el.style.animation = ""), 500);
}

// Inject shake keyframe
const style = document.createElement("style");
style.textContent = `@keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }`;
document.head.appendChild(style);

function showMovieDetail(movieId) {
  // 1. Cari data film berdasarkan ID dari array koleksi Anda
  // (Asumsi nama variabel array Anda adalah 'movies' atau 'collection')
  const movie = movies.find((m) => m.id === movieId);

  if (movie) {
    // 2. Isi konten ke halaman detail
    document.getElementById("detail-title").innerText = movie.title;
    document.getElementById("detail-meta").innerText =
      `${movie.genre} • ${movie.year} • ⭐ ${movie.rating}/10`;

    // Jika ada notes/sinopsis, tampilkan. Jika kosong, beri teks default.
    document.getElementById("detail-notes").innerText =
      movie.notes || "Tidak ada sinopsis atau catatan untuk film ini.";

    // 3. Pindah ke halaman detail menggunakan fungsi switchPage yang sudah Anda punya
    switchPage("detail");
  }
}

function putarVideo(elementId, videoId, title, desc, year, score, genre) {
  const target = document.getElementById(elementId);
  if (!target) return;

  // Gunakan satu penutup backtick (`) untuk seluruh blok HTML ini
  target.innerHTML = `
        <div class="video-active-container" style="display: flex; gap: 20px; background: #1a1a1a; padding: 20px; border-radius: 12px; border: 1px solid #e50914; align-items: flex-start;">
            
            <div style="flex: 2; min-width: 300px;">
                <div style="position:relative; padding-bottom:56.25%; height:0; border-radius:8px; overflow:hidden;">
                    <iframe 
                        style="position:absolute; top:0; left:0; width:100%; height:100%;"
                        src="https://www.youtube.com/embed/${videoId}?autoplay=1" 
                        frameborder="0" 
                        allow="autoplay; encrypted-media" 
                        allowfullscreen>
                    </iframe>
                </div>
            </div>

            <div style="flex: 1; display: flex; flex-direction: column; color: white;">
                <h2 style="margin: 0 0 10px 0;">${title}</h2>
                <p style="color: #e50914; font-weight: bold; margin-bottom: 10px;">
                    ${genre} • ${year} • ⭐ ${score}/10
                </p>
                <p style="color: #ccc; font-size: 14px; line-height: 1.5;">${desc}</p>
                
                <div style="margin-top: 20px; display: flex; gap: 10px;">
                    <button onclick="addToFavorite('${title}', '${genre}', ${year}, ${score})" 
                            style="flex: 1; background: #e50914; color: white; border: none; padding: 10px; border-radius: 5px; cursor: pointer; font-weight: bold;">
                        + My List
                    </button>
                    <button onclick="renderTrendingFull()" 
                            style="flex: 1; background: #333; color: white; border: none; padding: 10px; border-radius: 5px; cursor: pointer;">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;

  // Matikan onclick supaya tidak refresh saat area video diklik
  target.onclick = null;
  target.style.cursor = "default";
}
