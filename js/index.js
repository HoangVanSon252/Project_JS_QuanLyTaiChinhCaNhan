// --- Tính năng 1: Đóng/Mở menu tài khoản ---
// Lấy thẻ HTML
const clickAccount = document.getElementById("account");
const contentMenu = document.querySelector(".content-menu");

// Bấm vào nút tài khoản (toggle menu)
clickAccount.addEventListener("click", (event) => {
  contentMenu.classList.toggle("active");
});

document.addEventListener("click", (event) => {
  // Nếu chỗ vừa click không nằm trong khu vực của nút tài khoản -> Ẩn menu
  if (!clickAccount.contains(event.target)) {
    contentMenu.classList.remove("active");
  }
});

// --- Tính năng 2: Kiểm tra đăng nhập ---
const currentUserString = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUserString) {
  window.location.href = "./pages/login.html";
} else {
  const currentUser = currentUserString.fullName;
  const nameSpan = document.querySelector("#account .title-menu span");
  if (nameSpan) {
    nameSpan.innerText = currentUser;
  }
}

// --- Tính năng 3: Đăng xuất ---
const logoutSpan = document.getElementById("logout");
logoutSpan.addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  window.location.href = "./pages/login.html";
});
