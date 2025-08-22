
  document.addEventListener("DOMContentLoaded", () => {
    const output = document.getElementById("product");
    const searchInput = document.getElementById("default-search");
    const cartIcon = document.getElementById("cart-icon");
    const cartCount = document.getElementById("cart-count");

    const notifIcon = document.getElementById("notification-icon");
    const notifBadge = document.getElementById("notif-badge");
    const modal = document.getElementById("history-modal");
    const closeModal = document.getElementById("close-modal");
    const historyList = document.getElementById("history-list");

    // === Profil User ===
    const profileArea = document.getElementById("profile-area");
    const profileName = document.getElementById("profile-name");
    const profileImage = document.getElementById("profile-image");

    // Ambil data user dari localStorage
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

    if (loggedInUser && profileName && profileImage) {
      profileName.textContent = loggedInUser.username;
      if (loggedInUser.image) {
        profileImage.src = loggedInUser.image;
      }
    }

    // Klik ke halaman profil
    profileArea?.addEventListener("click", () => {
      window.location.href = "profil.html";
    });

    let allProducts = [];

    async function getDataProduct() {
      const res = await fetch("https://fakestoreapi.com/products/");
      allProducts = await res.json();
      showProducts(allProducts);
      updateCartBadge();
      updateNotifBadge();
    }

    function showProducts(data) {
      output.innerHTML = "";
      if (data.length === 0) {
        output.innerHTML = `<p class="text-center text-white mt-10">Produk tidak ditemukan.</p>`;
        return;
      }

      data.forEach(element => {
        const card = `
          <div class="product-card w-72 h-96 bg-white rounded-2xl shadow-lg p-4 flex flex-col items-center hover:bg-gray-100 hover:scale-105 transition-transform duration-300 cursor-pointer" data-id="${element.id}">
            <img class="w-32 h-32 object-contain mb-4" src="${element.image}" alt="${element.title}" />
            <h2 class="text-lg font-semibold text-gray-800 text-center line-clamp-1">${element.title}</h2>
            <div class="flex items-center text-sm text-gray-500 mt-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-yellow-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 15l-5.878 3.09 1.122-6.545L.488 6.91l6.562-.955L10 0l2.95 5.955 6.562.955-4.756 4.635 1.122 6.545z"/>
              </svg>
              <span>5.0</span>
              <span class="ml-1 text-gray-400">(1.2k Reviews)</span>
            </div>
            <div class="text-xl font-bold text-gray-800 mt-2">$${element.price}</div>
            <div class="flex gap-2 mt-4 w-full">
              <button class="keranjang-btn flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-200" data-id="${element.id}">Add to Cart</button>
              <button class="buy-now-btn flex-1 bg-black text-white py-2 rounded-lg hover:bg-gray-800" data-id="${element.id}">Buy Now</button>
            </div>
          </div>
        `;

        const wrapper = document.createElement("div");
        wrapper.innerHTML = card;

        wrapper.querySelector(".product-card").addEventListener("click", (e) => {
          if (e.target.closest(".keranjang-btn") || e.target.closest(".buy-now-btn")) return;
          const id = e.currentTarget.getAttribute("data-id");
          window.location.href = `detail.html?id=${id}`;
        });

        wrapper.querySelector(".keranjang-btn").addEventListener("click", (e) => {
          e.stopPropagation();
          const id = parseInt(e.currentTarget.getAttribute("data-id"));
          let cart = JSON.parse(localStorage.getItem("cart")) || [];
          cart.push(id);
          localStorage.setItem("cart", JSON.stringify(cart));
          simpanRiwayatProduk(element.title, "Ditambahkan ke keranjang");
          updateCartBadge();
          alert("Produk ditambahkan ke keranjang!");
        });

        wrapper.querySelector(".buy-now-btn").addEventListener("click", (e) => {
          e.stopPropagation();
          simpanRiwayatProduk(element.title, "Produk dibeli");
          alert("Produk berhasil di checkout. Terima kasih!");
        });

        output.appendChild(wrapper);
      });
    }

    searchInput.addEventListener("input", () => {
      const keyword = searchInput.value.toLowerCase();
      const filtered = allProducts.filter(p =>
        p.title.toLowerCase().includes(keyword)
      );
      showProducts(filtered);
    });

    function updateCartBadge() {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];
      if (cart.length > 0) {
        cartCount.textContent = cart.length;
        cartCount.classList.remove("hidden");
      } else {
        cartCount.classList.add("hidden");
      }
    }

    function updateNotifBadge() {
      const history = JSON.parse(localStorage.getItem("history")) || [];
      if (history.length > 0) {
        notifBadge.textContent = history.length;
        notifBadge.classList.remove("hidden");
      } else {
        notifBadge.classList.add("hidden");
      }
    }

    function simpanRiwayatProduk(namaProduk, status) {
      const history = JSON.parse(localStorage.getItem("history")) || [];
      history.push({
        name: namaProduk,
        status: status,
        time: new Date().toISOString()
      });
      localStorage.setItem("history", JSON.stringify(history));
      updateNotifBadge();
    }

    notifIcon?.addEventListener("click", () => {
      showHistory();
      modal.classList.remove("hidden");
    });

    closeModal?.addEventListener("click", () => {
      modal.classList.add("hidden");
    });

    function showHistory() {
      const history = JSON.parse(localStorage.getItem("history")) || [];
      historyList.innerHTML = "";

      if (history.length === 0) {
        historyList.innerHTML = "<p class='text-gray-500'>Belum ada riwayat produk.</p>";
        return;
      }

      history.reverse().forEach(item => {
        const date = new Date(item.time);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const timeString = `${date.toLocaleDateString('id-ID', options)} pukul ${date.toLocaleTimeString('id-ID')}`;

        const entry = `
          <div class="border rounded p-3 shadow">
            <h3 class="font-semibold">${item.name}</h3>
            <p>Status: <span class="font-medium text-blue-600">${item.status}</span></p>
            <p>Waktu: ${timeString}</p>
          </div>
        `;
        historyList.innerHTML += entry;
      });
    }

    const clearHistoryBtn = document.getElementById("clear-history");

    clearHistoryBtn?.addEventListener("click", () => {
      const konfirmasi = confirm("Apakah kamu yakin ingin menghapus semua riwayat?");
      if (konfirmasi) {
        localStorage.removeItem("history");
        updateNotifBadge();
        showHistory();
        alert("Riwayat produk berhasil dihapus.");
      }
    });

    getDataProduct();

    cartIcon?.addEventListener("click", () => {
      window.location.href = "keranjang.html";
    });
  });

