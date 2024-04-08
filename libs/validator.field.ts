const validateUsername = (username : string)=>{
    const usernameRegex = /^[a-zA-Z0-9_]{6,20}$/;
    return usernameRegex.test(username);
}

const validateEmail = (email : string)=>{
    const emailRegex = /^[a-zA-Z0-9_]+@[a-zA-Z0-9_]+\.[a-zA-Z0-9_]+$/;
    return emailRegex.test(email);
}

const validatePassword = (password : string)=>{
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return  passwordRegex.test(password);
}

export { validateUsername, validateEmail , validatePassword}