const apiBase = 'http://localhost:3000/api';
const form = document.getElementById('register-form');
const username = document.getElementById('username');
const email = document.getElementById('email');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirm-password');
const phone = document.getElementById('phone');
const birthDate = document.getElementById('birth-date');
const genderRadios = document.getElementsByName('gender');

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (username.value.trim() === '') {
        alert('请输入用户名');
        return;
    }

    if (password.value.trim() === '') {
        alert('请输入密码');
        return;
    }
    if (password.value !== confirmPassword.value) {
        alert('两次输入的密码不一致');
        return;
    }
    if (phone.value.trim() === '') {
        alert('电话号码不为空！');
        return;
    }
    if (email.value.trim() === '') {
        alert('邮箱不为空！');
        return;
    }

    if (birthDate.value === '') {
        alert('请选择出生日期');
        return;
    }

    let genderSelect = false;
    let genderValue = '';
    for (let i = 0; i < genderRadios.length; i++) {
        if (genderRadios[i].checked) {
            genderSelect = true;
            genderValue = genderRadios[i].value;
            break;
        }
    }
    if (!genderSelect) {
        alert('请选择性别');
        return;
    }

    try {
        const response = await fetch(`${apiBase}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username.value.trim(),
                password: password.value,
                email: email.value.trim(),
                phone: phone.value.trim(),
                birthDate: birthDate.value,
                gender: genderValue
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '注册失败');
        }

        const result = await response.json();
        alert('注册成功，用户ID：' + result.userId);
        window.location.href = './首页.html';
    } catch (error) {
        console.error(error);
        alert('注册失败：' + error.message);
    }
});

// 用户名正则验证
username.addEventListener('blur', function () {
    const value = this.value;
    const regex = /^(?![0-9])[a-zA-Z0-9]+$/;
    if (value && !regex.test(value)) {
        alert('用户名格式不正确,确保第一位不是数字或特殊符号');
        this.value = '';
    }
});

// 密码正则验证
password.addEventListener('blur', function () {
    const value = this.value;
    const regex = /^(?=.*[0-9])(?=.*[a-zA-Z])(?=.*[!@#$%^&*/]).{8,}$/;

    if (value.length < 8) {
        alert('输入密码不少于8位');
    } else if (!regex.test(value)) {
        alert('密码格式不正确，确保包含数字、字母和特殊符合');
        this.value = '';
    }
});

// 手机正则验证
phone.addEventListener('blur', function () {
    const value = this.value;
    const regex = /^1[3456789]\d{9}$/;

    if (value && !regex.test(value)) {
        alert('电话号码格式错误');
        this.value = '';
    }
});

// 邮箱正则验证
email.addEventListener('blur', function () {
    const value = this.value;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (value && !regex.test(value)) {
        alert('邮箱格式不正确');
        this.value = '';
    }
});