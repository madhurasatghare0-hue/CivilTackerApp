import { useSession } from '../store/sessionStore';

export const STRINGS = {
    en: {
        appName: 'BuildFlow',
        appTagline: 'Building Plan Management',
        welcome: 'Welcome back',
        loginSubtitle: 'Login to your account',
        selectRole: 'Select your role',
        role_LEAD_ARCHITECT: 'Lead Architect',
        role_ARCHITECT_TEAM: 'Architect Team',
        role_CLIENT: 'Client',
        emailOrMobile: 'Email / Mobile number',
        mobileNumber: 'Mobile number',
        userIdOrEmail: 'User ID / Email',
        password: 'Password',
        rememberMe: 'Remember me',
        forgotPassword: 'Forgot Password?',
        login: 'Login',
        sendOtp: 'Send OTP',
        loginWithPassword: 'Password Login',
        loginWithOtp: 'OTP Login',
        demoLogin: 'Demo mode: any email and password work',
        verifyOtp: 'Verify OTP',
        otpSentTo: (m) => `Enter the 6-digit code sent to ${m}`,
        resendIn: (s) => `Resend code in ${s}s`,
        resend: 'Resend code',
        verify: 'Verify & Continue',
        demoOtp: 'Demo mode: any code works',
        changeNumber: 'Change number',
        codeResent: 'A new code has been sent',

        // Tabs
        tabHome: 'Home',
        tabProjects: 'Projects',
        tabPermissions: 'Permissions',
        tabVault: 'Vault',
        tabMore: 'More',
        tabMyDocuments: 'My Documents',
        tabStatus: 'Status',
        tabProfile: 'Profile',

        // More Modal & Placeholders
        more: 'More Options',
        usersRoles: 'Users & Roles',
        auditLog: 'Audit Log / Timeline',
        alerts: 'Alerts',
        language: 'Language',
        logout: 'Log Out',
        clientDashboard: 'Client Dashboard',
        clientDocs: 'My Documents',
        clientStatus: 'Application Status',
        clientProfile: 'My Profile',
        permissionTracker: 'Permission Tracker',
        documentVault: 'Document Vault',
    },
    mr: {
        appName: 'BuildFlow',
        appTagline: 'इमारत आराखडा व्यवस्थापन',
        welcome: 'पुन्हा स्वागत आहे',
        loginSubtitle: 'आपल्या खात्यात लॉग इन करा',
        selectRole: 'आपली भूमिका निवडा',
        role_LEAD_ARCHITECT: 'मुख्य वास्तुविशारद',
        role_ARCHITECT_TEAM: 'वास्तुविशारद टीम',
        role_CLIENT: 'ग्राहक',
        emailOrMobile: 'ईमेल / मोबाईल क्रमांक',
        mobileNumber: 'मोबाईल क्रमांक',
        userIdOrEmail: 'युझर आयडी / ईमेल',
        password: 'पासवर्ड',
        rememberMe: 'मला लक्षात ठेवा',
        forgotPassword: 'पासवर्ड विसरलात?',
        login: 'लॉग इन',
        sendOtp: 'OTP पाठवा',
        loginWithPassword: 'पासवर्डने लॉग इन करा',
        loginWithOtp: 'OTP ने लॉग इन करा',
        demoLogin: 'डेमो मोड: कोणताही ईमेल व पासवर्ड चालेल',
        verifyOtp: 'OTP पडताळणी',
        otpSentTo: (m) => `${m} वर पाठवलेला 6 अंकी कोड टाका`,
        resendIn: (s) => `${s} सेकंदांनी कोड पुन्हा पाठवा`,
        resend: 'कोड पुन्हा पाठवा',
        verify: 'पडताळा आणि पुढे जा',
        demoOtp: 'डेमो मोड: कोणताही कोड चालेल',
        changeNumber: 'क्रमांक बदला',
        codeResent: 'नवीन कोड पाठवला आहे',

        // Tabs
        tabHome: 'मुख्यपृष्ठ',
        tabProjects: 'प्रकल्प',
        tabPermissions: 'परवानग्या',
        tabVault: 'व्हॉल्ट',
        tabMore: 'अधिक',
        tabMyDocuments: 'माझी कागदपत्रे',
        tabStatus: 'स्थिती',
        tabProfile: 'माझे प्रोफाईल',

        // More Modal & Placeholders
        more: 'अधिक पर्याय',
        usersRoles: 'वापरकर्ते आणि भूमिका',
        auditLog: 'ऑडिट नोंद आणि टाइमलाइन',
        alerts: 'सूचना',
        language: 'भाषा',
        logout: 'लॉग आउट',
        clientDashboard: 'ग्राहक डॅशबोर्ड',
        clientDocs: 'माझी कागदपत्रे',
        clientStatus: 'अर्ज स्थिती',
        clientProfile: 'माझे प्रोफाईल',
        permissionTracker: 'परवानगी ट्रॅकर',
        documentVault: 'कागदपत्र व्हॉल्ट',
    },
};

// Hook: const t = useT();  t('login')  or  t('otpSentTo', '98XXXXX101')
export function useT() {
    const lang = useSession((s) => s.lang);
    return (key, ...args) => {
        const value = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
        return typeof value === 'function' ? value(...args) : value;
    };
}
