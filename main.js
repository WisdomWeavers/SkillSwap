/*
 * File: main.js
 * Description: JavaScript for Skill Swap website.
 * Note: Uses vanilla JS (ES6).
 */
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Khởi tạo các biến toàn cục cho Authentication và Firestore
const auth = getAuth();
const db = getFirestore();
document.addEventListener('DOMContentLoaded', () => {

    async function fetchUsers() {
    const userCardsContainer = document.getElementById('user-cards-container');
    userCardsContainer.innerHTML = '<p>Đang tải danh sách người dùng...</p>';

    try {
        const usersCol = collection(db, 'users');
        const userSnapshot = await getDocs(usersCol);
        const usersList = userSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));

        // Gọi hàm renderUserCards với dữ liệu từ Firestore
        renderUserCards(usersList);
    } catch (error) {
        console.error("Lỗi khi lấy dữ liệu người dùng: ", error);
        userCardsContainer.innerHTML = '<p>Không thể tải dữ liệu. Vui lòng thử lại sau.</p>';
    }
}

// Gọi hàm này khi trang web tải xong
fetchUsers();
    const resources = {
        'Toán': [
            { title: 'Tài liệu ôn thi THPT QG môn Toán', url: 'https://www.vietjack.com/toan/ly-thuyet-toan.jsp', isPdf: false },
            { title: 'Đề thi thử THPT QG Toán', url: 'https://hochanh.org/de-thi-toan', isPdf: false },
        ],
        'Ngữ Văn': [
            { title: 'Tổng hợp kiến thức Ngữ văn 12', url: 'https://www.vietjack.com/ngu-van/soan-van-ngu-van-12.jsp', isPdf: false },
            { title: 'Các bài văn mẫu hay', url: 'https://hochanh.org/van-mau-lop-12', isPdf: false },
        ],
        'Tiếng Anh': [
            { title: 'Tài liệu ôn tập ngữ pháp Tiếng Anh', url: 'https://www.vietjack.com/ngu-phap-tieng-anh/ly-thuyet-ngu-phap-tieng-anh.jsp', isPdf: false },
            { title: 'Đề thi thử TOEIC, IELTS', url: 'https://hochanh.org/de-thi-tieng-anh', isPdf: false },
        ],
        'Hóa': [
            { title: 'Hóa học lớp 12 - lý thuyết và bài tập', url: 'https://www.vietjack.com/hoa-hoc/hoa-hoc-12.jsp', isPdf: false },
        ],
        'Vật Lý': [
            { title: 'Vật lý 12 - Chuyên đề nâng cao', url: 'https://www.vietjack.com/vat-ly/vat-ly-12.jsp', isPdf: false },
        ],
        'Sinh': [
            { title: 'Sinh học lớp 12', url: 'https://www.vietjack.com/sinh-hoc/sinh-hoc-12.jsp', isPdf: false },
        ],
        'Lịch Sử': [
            { title: 'Lịch sử 12 - Tổng hợp kiến thức', url: 'https://www.vietjack.com/lich-su/lich-su-12.jsp', isPdf: false },
        ],
        'Địa Lý': [
            { title: 'Địa lý 12 - Ôn thi THPT QG', url: 'https://www.vietjack.com/dia-ly/dia-ly-12.jsp', isPdf: false },
        ]
    };

    // --- UI Logic & Event Handlers ---

    // Navbar Mobile Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // Marketplace
    const userCardsContainer = document.getElementById('user-cards-container');
    const skillSearchInput = document.getElementById('skill-search');
    const filterButtons = document.querySelectorAll('.filter-btn');

    // Render user cards
    function renderUserCards(filteredUsers) {
        userCardsContainer.innerHTML = '';
        if (filteredUsers.length === 0) {
            userCardsContainer.innerHTML = '<p class="no-results">Không tìm thấy người dùng nào phù hợp.</p>';
        }
        filteredUsers.forEach(user => {
            const cardHtml = `
                <div class="user-card" data-subject="${user.subject.toLowerCase()}">
                    <img src="${user.avatar}" alt="Avatar của ${user.name}" class="user-avatar">
                    <h4>${user.name}</h4>
                    <p>Cung cấp: <strong>${user.subject}</strong></p>
                    <p>${user.description}</p>
                    <div class="skill-tags">
                        ${user.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                    </div>
                </div>
            `;
            userCardsContainer.innerHTML += cardHtml;
        });
    }

    // Filter by subject
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const subject = button.dataset.filter;
            let filteredUsers = users;
            if (subject !== 'all') {
                filteredUsers = users.filter(user => user.subject === subject);
            }
            renderUserCards(filteredUsers);
        });
    });
    
    // Search by skill
    skillSearchInput.addEventListener('input', () => {
        const query = skillSearchInput.value.toLowerCase();
        const filteredUsers = users.filter(user => 
            user.skills.some(skill => skill.toLowerCase().includes(query)) ||
            user.name.toLowerCase().includes(query) ||
            user.subject.toLowerCase().includes(query)
        );
        renderUserCards(filteredUsers);
    });

    renderUserCards(users); // Initial render

    // Resource Section
    const resourceTabButtons = document.querySelectorAll('.subject-tabs .tab-btn');
    const resourceContent = document.getElementById('resource-content');

    // Render resource links
    function renderResourceLinks(subject) {
        resourceContent.innerHTML = '';
        let links = [];
        if (subject === 'all') {
            // Lấy tất cả link từ mọi môn học
            for (const key in resources) {
                links = links.concat(resources[key].map(link => ({ ...link, subject: key })));
            }
        } else {
            links = resources[subject] || [];
        }
        
        if (links.length === 0) {
            resourceContent.innerHTML = `<p>Chưa có tài liệu nào cho môn ${subject}.</p>`;
            return;
        }

        const ul = document.createElement('ul');
        links.forEach(link => {
            const li = document.createElement('li');
            li.innerHTML = `
                <a href="${link.url}" target="_blank" rel="noopener noreferrer">
                    ${link.title} <i class="fas fa-external-link-alt"></i>
                </a>
            `;
            // Thêm class dựa trên môn học để phân biệt
            if(subject === 'all') {
                const subjectSpan = document.createElement('span');
                subjectSpan.textContent = ` (${link.subject})`;
                subjectSpan.style.color = '#888';
                li.querySelector('a').appendChild(subjectSpan);
            }
            
            ul.appendChild(li);
        });
        resourceContent.appendChild(ul);
    }
    
    // Switch tabs
    resourceTabButtons.forEach(button => {
        button.addEventListener('click', () => {
            resourceTabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const subject = button.dataset.subject;
            renderResourceLinks(subject);
        });
    });

    renderResourceLinks('all'); // Initial render

    // Modals
    const modalTriggers = document.querySelectorAll('[data-modal-trigger]');
    const modalCloseButtons = document.querySelectorAll('[data-modal-close]');
    
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const modalId = trigger.dataset.modalTrigger;
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.style.display = 'flex';
                document.body.style.overflow = 'hidden'; // Vô hiệu hóa cuộn trang
            }
        });
    });

    modalCloseButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modalId = button.dataset.modalClose;
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.style.display = 'none';
                document.body.style.overflow = ''; // Cho phép cuộn trang lại
            }
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
            document.body.style.overflow = '';
        }
    });

    // Tab logic for Auth Modal
    window.openAuthTab = function(evt, authName) {
        const tabpanels = document.querySelectorAll('.tab-panel');
        tabpanels.forEach(panel => panel.style.display = 'none');

        const tablinks = document.querySelectorAll('.tab-link');
        tablinks.forEach(link => link.classList.remove('active'));

        document.getElementById(authName).style.display = 'block';
        evt.currentTarget.classList.add('active');
    };

    // Form Validation (Client-side only)
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    function validateForm(form, fields) {
        let isValid = true;
        fields.forEach(field => {
            const input = form.querySelector(`#${field.id}`);
            const error = form.querySelector(`#${field.id}-error`);
            error.textContent = '';
            
            if (!input.value.trim()) {
                error.textContent = field.emptyMsg;
                isValid = false;
            } else if (field.type === 'email' && !input.value.includes('@')) {
                error.textContent = 'Email không hợp lệ.';
                isValid = false;
            } else if (field.type === 'password' && input.value.length < 6) {
                error.textContent = 'Mật khẩu phải có ít nhất 6 ký tự.';
                isValid = false;
            }
        });
        return isValid;
    }

    registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const errorMsg = document.getElementById('register-email-error');
    errorMsg.textContent = ''; // Xóa lỗi cũ

    try {
        // 1. Tạo tài khoản người dùng với Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2. Lưu thông tin người dùng vào Firestore Database
        await addDoc(collection(db, "users"), {
            uid: user.uid, // Sử dụng UID để liên kết với tài khoản Auth
            name: name,
            email: email,
            // Thêm các trường khác nếu cần thiết (ví dụ: avatar, kỹ năng,...)
            subject: 'Chưa có', // Cần thêm form để người dùng chọn
            skills: ['Đang cập nhật'],
        });

        alert('Đăng ký thành công! Chào mừng bạn đến với Skill Swap.');
        document.getElementById('auth-modal').style.display = 'none'; // Đóng modal
        registerForm.reset(); // Xóa dữ liệu đã nhập
        
    } catch (error) {
        // Xử lý các lỗi đăng ký từ Firebase
        const errorCode = error.code;
        if (errorCode === 'auth/email-already-in-use') {
            errorMsg.textContent = 'Email này đã được sử dụng. Vui lòng đăng nhập hoặc dùng email khác.';
        } else if (errorCode === 'auth/weak-password') {
            errorMsg.textContent = 'Mật khẩu quá yếu (tối thiểu 6 ký tự).';
        } else {
            errorMsg.textContent = 'Đăng ký thất bại: ' + error.message;
        }
    }
});