const fullURL = window.location.href;
    document.getElementById("protocol").textContent = window.location.protocol;
    document.getElementById("host").textContent = window.location.host;
    document.getElementById("pathname").textContent = window.location.pathname;
    document.getElementById("search").textContent = window.location.search;
    document.getElementById("hash").textContent = window.location.hash;
    console.log('URL lengkap:', fullURL);