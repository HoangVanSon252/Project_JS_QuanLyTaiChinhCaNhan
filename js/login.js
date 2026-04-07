const currentUserString = localStorage.getItem("currentUser");

if (currentUserString) {
  window.location.replace("../index.html");
}

// --- 1. Mock Data ---
const data = {
  users: [
    {
      id: 1,
      fullName: "Nguyễn Văn A",
      email: "nguyenvana@gmail.com",
      password: "123456",
      phone: "0987654321",
      gender: true,
      status: true,
    },
    {
      id: 2,
      fullName: "Phạm Thị B",
      email: "phamthib@gmail.com",
      password: "123456",
      phone: "0987654321",
      gender: false,
      status: true,
    },
  ],
};
// --- 2. Toast ---
const toastContainer = document.getElementById("toast-container");

const toastDetails = {
  success: {
    icon: "fa-solid fa-circle-check",
    title: "Thành công",
    text: "Đăng nhập thành công! Đang chuyển hướng...",
  },
  error: {
    icon: "fa-solid fa-circle-xmark",
    title: "Lỗi",
    text: "Email hoặc mật khẩu không đúng. Vui lòng thử lại.",
  },
  warning: {
    icon: "fa-solid fa-triangle-exclamation",
    title: "Cảnh báo",
    text: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.",
  },
  errStatus: {
    icon: "fa-solid fa-triangle-exclamation",
    title: "Cảnh báo",
    text: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.",
  },
};

// --- 3. Hàm hiển thị Toast ---
function createToast(type) {
  toastContainer.innerHTML = "";

  const toast = document.createElement("div");
  toast.className = `toast-message ${type}`;

  const detail = toastDetails[type];
  const text = detail.text;

  toast.innerHTML = `
    <div class="toast-icon">
      <i class="${detail.icon}"></i>
    </div>
    <div class="toast-content">
      <div class="toast-title">${detail.title}</div>
      <div class="toast-text">${text}</div>
    </div>
    <div class="toast-close" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </div>
    <div class="toast-progress"></div>
  `;

  toastContainer.appendChild(toast);

  // Tự động đóng toast
  setTimeout(() => {
    if (toastContainer.contains(toast)) {
      toast.remove();
    }
  }, 3000);
}

// --- 4. Logic xử lý Đăng nhập ---
const btnLogin = document.getElementById("btnLogin");
const eye = document.getElementById("eye");
const password = document.getElementById("password");

eye.addEventListener("click", () => {
  if (password.type === "password") {
    password.type = "text";
    eye.innerHTML = "<i class='fa-solid fa-eye-slash'></i>";
  } else {
    password.type = "password";
    eye.innerHTML = "<i class='fa-solid fa-eye'></i>";
  }
});

// Lấy danh sách users từ localStorage, nếu không có thì lấy mock data "data.users"
let usersList = JSON.parse(localStorage.getItem("users"));
if (!usersList || usersList.length === 0) {
  usersList = data.users;
  // Khởi tạo luôn localStorage để dùng cho lần sau
  localStorage.setItem("users", JSON.stringify(usersList));
}

btnLogin.addEventListener("click", (e) => {
  e.preventDefault();

  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;
  const form = document.getElementById("form");

  // Kiểm tra nếu bỏ trống trường nhập
  if (!user || !pass) {
    createToast("warning");
    return;
  }

  // Tìm tài khoản xem có khớp email và pass không
  const foundUser = usersList.find(
    (u) => u.email === user && u.password === pass,
  );

  if (foundUser) {
    // Kiểm tra trạng thái tài khoản
    if (foundUser.status === false) {
      createToast("errStatus");
      return;
    }

    // Đăng nhập đúng và không bị khóa -> Lưu phiên đăng nhập vào LocalStorage
    const userData = {
      id: foundUser.id,
      fullName: foundUser.fullName,
      status: foundUser.status,
    };
    // xác nhận đã đăng ký
    localStorage.setItem("currentUser", JSON.stringify(userData));
    //gọi toast
    createToast("success");
    //chuyển đến trang admin sau khi tất cả đều ok
    setTimeout(() => {
      window.location.href = "../index.html";
    }, 1500);
  } else {
    createToast("error");
    form.reset();
  }
});

// --- 5. Hiệu ứng mượt lúc chuyển trang ---
document.querySelectorAll('.footer-form a').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const target = this.href;
    const container = document.querySelector('.container');
    
    // Thêm animation zoomOut
    container.style.animation = 'zoomOut 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.15) forwards';
    
    // Đợi animation hoàn thành rồi mới chuyển trang
    setTimeout(() => {
        window.location.href = target;
    }, 380);
  });
});
//
