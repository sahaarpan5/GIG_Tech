
import React, { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, { AndroidImportance } from '@notifee/react-native';

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    StatusBar,
    Platform,
    KeyboardAvoidingView,
    ScrollView,
    Image,
    Modal,
    Alert,
    ActivityIndicator,
    PanResponder,
} from 'react-native';
import axios from 'axios';
import API from '../../util/API';
import { useNavigation } from '@react-navigation/native';
import { captureRef } from 'react-native-view-shot';

const LANGUAGES = [
    { key: 'English', label: 'English', native: 'English', code: 'EN' },
    { key: 'Hindi', label: 'Hindi', native: 'हिन्दी', code: 'हि' },
    { key: 'Bengali', label: 'Bengali', native: 'বাংলা', code: 'বাং' },
];










const REGISTRATION_TRANSLATIONS = {
    English: {
        createAccountTitle: 'Create your account',
        subtitle: 'Join thousands of gig workers near you',

        fullName: 'Full Name (As per Aadhaar)',
        enterFullName: 'Enter full name as per Aadhaar',

        mobile: 'Mobile Number',
        enterMobile: 'Enter 10-digit mobile number',
        verifyMobile: 'Verify Mobile Number',
        verified: 'Verified',

        email: 'Email ID',
        enterEmail: 'Enter your email address',

        dob: 'Date of Birth',
        datePlaceholder: 'DD/MM/YYYY',

        gender: 'Gender',
        male: 'Male',
        female: 'Female',
        other: 'Other',

        preferredLocation: 'Preferred Work Location',
        selectLocation: 'Select preferred work location',

        workCategory: 'Work Category',
        selectCategory: 'Select work category',

        state: 'State',
        selectState: 'Select state',

        district: 'City',
        selectDistrict: 'Select city',

        pinCode: 'PIN Code',
        enterPinCode: 'Enter 6-digit PIN code',

        fullAddress: 'Full Address',
        enterAddress: 'Enter your complete address',

        declaration: 'Declaration',
        declarationText:
            'I agree to the GigTech Privacy Policy and consent to the processing of my personal information for registration and onboarding.',

        createButton: 'Create Account',
        alreadyAccount: 'Already have an account?',
        signIn: 'Sign In',

        chooseLanguage: 'Choose Language',
        search: 'Search...',
        noOptions: 'No options available.',

        otpTitle: 'Mobile Number Verification',
        otpSubtitle: 'Enter the 4-digit OTP sent to your mobile number.',
        enterOtp: 'Enter 4-digit OTP',
        verifyOtp: 'Verify OTP',
        resendOtp: 'Resend OTP',
        otpRequired: 'Please enter the 4-digit OTP.',
        invalidOtp: 'Invalid OTP. Please try again.',
        otpSuccess: 'Mobile number verified successfully.',
        mobileNotVerified: 'Please verify your mobile number first.',
        otpSendTest: 'Testing OTP: 1234',

        requiredFields: 'Required Fields',
        fillRequired: 'Please complete all required fields.',
        invalidMobile: 'Please enter a valid 10-digit mobile number.',
        invalidEmail: 'Please enter a valid email address.',
        invalidPin: 'Please enter a valid 6-digit PIN code.',
        invalidDob: 'Please enter your date of birth in DD/MM/YYYY format.',
        invalidDate: 'Please enter a valid date of birth.',
        acceptDeclaration: 'Please accept the declaration to continue.',
        selectStateFirst: 'Please select State first.',
        success: 'Success',
        formCompleted: 'All registration fields are completed.',

        dropdownTitles: {
            location: 'Select Preferred Work Location',
            category: 'Select Work Category',
            state: 'Select State',
            district: 'Select District',
        },

        locations: {
            Kolkata: 'Kolkata',
            'New Town': 'New Town',
            Rajarhat: 'Rajarhat',
            'Salt Lake': 'Salt Lake',
            Howrah: 'Howrah',
            Durgapur: 'Durgapur',
        },

        categories: {
            Delivery: 'Delivery',
            Driver: 'Driver',
            Trades: 'Trades',
            Events: 'Events',
            Cleaning: 'Cleaning',
            Security: 'Security',
        },
    },

    Hindi: {
        createAccountTitle: 'अपना खाता बनाएँ',
        subtitle: 'अपने आसपास हजारों गिग वर्कर्स से जुड़ें',

        fullName: 'पूरा नाम (आधार के अनुसार)',
        enterFullName: 'आधार के अनुसार पूरा नाम दर्ज करें',

        mobile: 'मोबाइल नंबर',
        enterMobile: '10 अंकों का मोबाइल नंबर दर्ज करें',
        verifyMobile: 'मोबाइल नंबर सत्यापित करें',
        verified: 'सत्यापित',

        email: 'ईमेल आईडी',
        enterEmail: 'अपना ईमेल पता दर्ज करें',

        dob: 'जन्म तिथि',
        datePlaceholder: 'दिन/महीना/वर्ष',

        gender: 'लिंग',
        male: 'पुरुष',
        female: 'महिला',
        other: 'अन्य',

        preferredLocation: 'पसंदीदा कार्य स्थान',
        selectLocation: 'पसंदीदा कार्य स्थान चुनें',

        workCategory: 'कार्य श्रेणी',
        selectCategory: 'कार्य श्रेणी चुनें',

        state: 'राज्य',
        selectState: 'राज्य चुनें',

        district: 'शहर',
        selectDistrict: 'शहर चुनें',

        pinCode: 'पिन कोड',
        enterPinCode: '6 अंकों का पिन कोड दर्ज करें',

        fullAddress: 'पूरा पता',
        enterAddress: 'अपना पूरा पता दर्ज करें',

        declaration: 'घोषणा',
        declarationText:
            'मैं GigTech की गोपनीयता नीति से सहमत हूँ और पंजीकरण तथा ऑनबोर्डिंग के लिए अपनी व्यक्तिगत जानकारी के प्रसंस्करण की सहमति देता/देती हूँ।',

        createButton: 'खाता बनाएँ',
        alreadyAccount: 'पहले से खाता है?',
        signIn: 'साइन इन करें',

        chooseLanguage: 'भाषा चुनें',
        search: 'खोजें...',
        noOptions: 'कोई विकल्प उपलब्ध नहीं है।',

        otpTitle: 'मोबाइल नंबर सत्यापन',
        otpSubtitle: 'अपने मोबाइल नंबर पर भेजा गया 4 अंकों का OTP दर्ज करें।',
        enterOtp: '4 अंकों का OTP दर्ज करें',
        verifyOtp: 'OTP सत्यापित करें',
        resendOtp: 'OTP दोबारा भेजें',
        otpRequired: 'कृपया 4 अंकों का OTP दर्ज करें।',
        invalidOtp: 'गलत OTP। कृपया दोबारा प्रयास करें।',
        otpSuccess: 'मोबाइल नंबर सफलतापूर्वक सत्यापित हो गया।',
        mobileNotVerified: 'कृपया पहले अपना मोबाइल नंबर सत्यापित करें।',
        otpSendTest: 'टेस्ट OTP: 1234',

        requiredFields: 'आवश्यक जानकारी',
        fillRequired: 'कृपया सभी आवश्यक जानकारी भरें।',
        invalidMobile: 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
        invalidEmail: 'कृपया सही ईमेल पता दर्ज करें।',
        invalidPin: 'कृपया सही 6 अंकों का पिन कोड दर्ज करें।',
        invalidDob: 'कृपया जन्म तिथि DD/MM/YYYY प्रारूप में दर्ज करें।',
        invalidDate: 'कृपया सही जन्म तिथि दर्ज करें।',
        acceptDeclaration: 'आगे बढ़ने के लिए कृपया घोषणा स्वीकार करें।',
        selectStateFirst: 'कृपया पहले राज्य चुनें।',
        success: 'सफलता',
        formCompleted: 'पंजीकरण की सभी जानकारी पूरी हो गई है।',

        dropdownTitles: {
            location: 'पसंदीदा कार्य स्थान चुनें',
            category: 'कार्य श्रेणी चुनें',
            state: 'राज्य चुनें',
            district: 'जिला चुनें',
        },

        locations: {
            Kolkata: 'कोलकाता',
            'New Town': 'न्यू टाउन',
            Rajarhat: 'राजारहाट',
            'Salt Lake': 'सॉल्ट लेक',
            Howrah: 'हावड़ा',
            Durgapur: 'दुर्गापुर',
        },

        categories: {
            Delivery: 'डिलीवरी',
            Driver: 'ड्राइवर',
            Trades: 'तकनीकी कार्य',
            Events: 'कार्यक्रम',
            Cleaning: 'सफाई',
            Security: 'सुरक्षा',
        },
    },

    Bengali: {
        createAccountTitle: 'আপনার অ্যাকাউন্ট তৈরি করুন',
        subtitle: 'আপনার কাছাকাছি হাজার হাজার গিগ কর্মীর সঙ্গে যুক্ত হন',

        fullName: 'পুরো নাম (আধার অনুযায়ী)',
        enterFullName: 'আধার অনুযায়ী পুরো নাম লিখুন',

        mobile: 'মোবাইল নম্বর',
        enterMobile: '১০ সংখ্যার মোবাইল নম্বর লিখুন',
        verifyMobile: 'মোবাইল নম্বর যাচাই করুন',
        verified: 'যাচাই হয়েছে',

        email: 'ইমেল আইডি',
        enterEmail: 'আপনার ইমেল ঠিকানা লিখুন',

        dob: 'জন্ম তারিখ',
        datePlaceholder: 'দিন/মাস/বছর',

        gender: 'লিঙ্গ',
        male: 'পুরুষ',
        female: 'মহিলা',
        other: 'অন্যান্য',

        preferredLocation: 'পছন্দের কাজের স্থান',
        selectLocation: 'পছন্দের কাজের স্থান নির্বাচন করুন',

        workCategory: 'কাজের বিভাগ',
        selectCategory: 'কাজের বিভাগ নির্বাচন করুন',

        state: 'রাজ্য',
        selectState: 'রাজ্য নির্বাচন করুন',

        district: 'শহর',
        selectDistrict: 'শহর নির্বাচন করুন',

        pinCode: 'পিন কোড',
        enterPinCode: '৬ সংখ্যার পিন কোড লিখুন',

        fullAddress: 'সম্পূর্ণ ঠিকানা',
        enterAddress: 'আপনার সম্পূর্ণ ঠিকানা লিখুন',

        declaration: 'ঘোষণা',
        declarationText:
            'আমি GigTech-এর গোপনীয়তা নীতিতে সম্মতি জানাচ্ছি এবং নিবন্ধন ও অনবোর্ডিংয়ের জন্য আমার ব্যক্তিগত তথ্য প্রক্রিয়াকরণে সম্মতি দিচ্ছি।',

        createButton: 'অ্যাকাউন্ট তৈরি করুন',
        alreadyAccount: 'আগে থেকেই অ্যাকাউন্ট আছে?',
        signIn: 'সাইন ইন',

        chooseLanguage: 'ভাষা নির্বাচন করুন',
        search: 'খুঁজুন...',
        noOptions: 'কোনও বিকল্প উপলব্ধ নেই।',

        otpTitle: 'মোবাইল নম্বর যাচাইকরণ',
        otpSubtitle: 'আপনার মোবাইলে পাঠানো ৪ সংখ্যার OTP লিখুন।',
        enterOtp: '৪ সংখ্যার OTP লিখুন',
        verifyOtp: 'OTP যাচাই করুন',
        resendOtp: 'আবার OTP পাঠান',
        otpRequired: 'অনুগ্রহ করে ৪ সংখ্যার OTP লিখুন।',
        invalidOtp: 'ভুল OTP। অনুগ্রহ করে আবার চেষ্টা করুন।',
        otpSuccess: 'মোবাইল নম্বর সফলভাবে যাচাই হয়েছে।',
        mobileNotVerified: 'অনুগ্রহ করে প্রথমে মোবাইল নম্বর যাচাই করুন।',
        otpSendTest: 'টেস্ট OTP: 1234',

        requiredFields: 'প্রয়োজনীয় তথ্য',
        fillRequired: 'অনুগ্রহ করে সমস্ত প্রয়োজনীয় তথ্য পূরণ করুন।',
        invalidMobile: 'অনুগ্রহ করে সঠিক ১০ সংখ্যার মোবাইল নম্বর লিখুন।',
        invalidEmail: 'অনুগ্রহ করে সঠিক ইমেল ঠিকানা লিখুন।',
        invalidPin: 'অনুগ্রহ করে সঠিক ৬ সংখ্যার পিন কোড লিখুন।',
        invalidDob: 'জন্ম তারিখ DD/MM/YYYY ফরম্যাটে লিখুন।',
        invalidDate: 'অনুগ্রহ করে সঠিক জন্ম তারিখ লিখুন।',
        acceptDeclaration: 'এগিয়ে যেতে অনুগ্রহ করে ঘোষণায় সম্মতি দিন।',
        selectStateFirst: 'অনুগ্রহ করে প্রথমে রাজ্য নির্বাচন করুন।',
        success: 'সফল',
        formCompleted: 'নিবন্ধনের সমস্ত তথ্য সম্পূর্ণ হয়েছে।',

        dropdownTitles: {
            location: 'পছন্দের কাজের স্থান নির্বাচন করুন',
            category: 'কাজের বিভাগ নির্বাচন করুন',
            state: 'রাজ্য নির্বাচন করুন',
            district: 'জেলা নির্বাচন করুন',
        },

        locations: {
            Kolkata: 'কলকাতা',
            'New Town': 'নিউ টাউন',
            Rajarhat: 'রাজারহাট',
            'Salt Lake': 'সল্টলেক',
            Howrah: 'হাওড়া',
            Durgapur: 'দুর্গাপুর',
        },

        categories: {
            Delivery: 'ডেলিভারি',
            Driver: 'ড্রাইভার',
            Trades: 'কারিগরি কাজ',
            Events: 'অনুষ্ঠান',
            Cleaning: 'পরিষ্কার-পরিচ্ছন্নতা',
            Security: 'নিরাপত্তা',
        },
    },
};



const SignaturePad = ({
    onSignedChange,
    placeholder,
    signatureRef,
    signatureActionsRef,
}) => {
    const [paths, setPaths] = useState([]);
    const currentPath = useRef([]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,

            onPanResponderGrant: (evt) => {
                const { locationX, locationY } = evt.nativeEvent;

                currentPath.current = [
                    { x: locationX, y: locationY },
                ];

                setPaths(prev => [
                    ...prev,
                    [...currentPath.current],
                ]);
            },

            onPanResponderMove: (evt) => {
                const { locationX, locationY } = evt.nativeEvent;

                currentPath.current.push({
                    x: locationX,
                    y: locationY,
                });

                setPaths(prev => {
                    const updated = [...prev];

                    if (updated.length > 0) {
                        updated[updated.length - 1] = [
                            ...currentPath.current,
                        ];
                    }

                    return updated;
                });
            },

            onPanResponderRelease: () => {
                if (currentPath.current.length > 0) {
                    onSignedChange(true);
                }
            },

            onPanResponderTerminate: () => {
                if (currentPath.current.length > 0) {
                    onSignedChange(true);
                }
            },
        })
    ).current;

    const clearSignature = () => {
        currentPath.current = [];
        setPaths([]);
        onSignedChange(false);
    };

    // Expose clear method to parent
    if (signatureActionsRef) {
        signatureActionsRef.current = {
            clear: clearSignature,
        };
    }

    return (
        <View>
            <View
                ref={signatureRef}
                collapsable={false}
                style={{
                    height: 160,
                    width: '100%',
                    backgroundColor: '#F7FAFB',
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderColor: '#D4E9EC',
                    borderStyle: 'dashed',
                    overflow: 'hidden',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
                {...panResponder.panHandlers}
            >
                {paths.length === 0 && (
                    <Text
                        pointerEvents="none"
                        style={{
                            color: '#A7B4B6',
                            fontSize: 13,
                        }}
                    >
                        {placeholder || 'Sign here with your finger'}
                    </Text>
                )}

                {paths.map((path, pathIndex) => (
                    <View
                        key={pathIndex}
                        style={StyleSheet.absoluteFillObject}
                        pointerEvents="none"
                    >
                        {path.map((point, index) => {
                            if (index === 0) return null;

                            const previous = path[index - 1];

                            const dx = point.x - previous.x;
                            const dy = point.y - previous.y;

                            const distance = Math.sqrt(
                                dx * dx + dy * dy
                            );

                            const angle =
                                (Math.atan2(dy, dx) * 180) / Math.PI;

                            return (
                                <View
                                    key={index}
                                    style={{
                                        position: 'absolute',
                                        left: previous.x,
                                        top: previous.y,
                                        width: distance,
                                        height: 2.5,
                                        backgroundColor: '#0A2E33',
                                        borderRadius: 2,
                                        transform: [
                                            { translateY: -1.25 },
                                            { rotate: `${angle}deg` },
                                        ],
                                    }}
                                />
                            );
                        })}
                    </View>
                ))}
            </View>

            <TouchableOpacity
                onPress={clearSignature}
                activeOpacity={0.7}
                style={{
                    alignSelf: 'flex-end',
                    marginTop: 8,
                    padding: 5,
                }}
            >
                <Text
                    style={{
                        color: '#E63E6D',
                        fontSize: 13,
                        fontWeight: '600',
                    }}
                >
                    Clear signature
                </Text>
            </TouchableOpacity>
        </View>
    );
};




const Registration = () => {
    // Form states
    const [consentCode, setConsentCode] = useState('');
    const [consentSubmitLoading, setConsentSubmitLoading] = useState(false);

    const navigation = useNavigation();

    const [accountLoading, setAccountLoading] = useState(false);
    const [workerCode, setWorkerCode] = useState('');


    const [locationSearch, setLocationSearch] = useState('');
    const [name, setName] = useState('');
    const [mobile, setMobile] = useState('');
    const [email, setEmail] = useState('');
    const [dob, setDob] = useState('');
    const [preferredLocation, setPreferredLocation] = useState('');
    const [workCategory, setWorkCategory] = useState('');
    const [state, setState] = useState('');
    const [district, setDistrict] = useState('');
    const [pinCode, setPinCode] = useState('');
    const [fullAddress, setFullAddress] = useState('');
    const [declarationAccepted, setDeclarationAccepted] = useState(false);
    const [preferredLocations, setPreferredLocations] = useState([]);
    const [loadingLocations, setLoadingLocations] = useState(false);
    const [preferredLocationId, setPreferredLocationId] = useState('');
    const [preferredLocationModalVisible, setPreferredLocationModalVisible] = useState(false);

    // OTP states
    const [mobileVerified, setMobileVerified] = useState(false);
    const [otpModalVisible, setOtpModalVisible] = useState(false);
    const [otp, setOtp] = useState('');
    const [otpLoading, setOtpLoading] = useState(false);
    const [generatedOtp, setGeneratedOtp] = useState('');

    // Modal states
    const [languageModalVisible, setLanguageModalVisible] = useState(false);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState('');
    const [dropdownSearch, setDropdownSearch] = useState('');


    const [workCategories, setWorkCategories] = useState([]);
    const [selectedWorkCategory, setSelectedWorkCategory] = useState('');
    const [selectedWorkCategoryId, setSelectedWorkCategoryId] = useState('');
    const [workCategoryModalVisible, setWorkCategoryModalVisible] = useState(false);
    const [loadingWorkCategories, setLoadingWorkCategories] = useState(false);
    const [workCategorySearch, setWorkCategorySearch] = useState('');


    const [genderOptions, setGenderOptions] = useState([]);
    const [gender, setGender] = useState('');
    const [genderId, setGenderId] = useState('');
    const [genderModalVisible, setGenderModalVisible] = useState(false);
    const [loadingGender, setLoadingGender] = useState(false);

    const [stateOptions, setStateOptions] = useState([]);
    const [selectedState, setSelectedState] = useState('');
    const [selectedStateId, setSelectedStateId] = useState('');
    const [stateModalVisible, setStateModalVisible] = useState(false);
    const [loadingStates, setLoadingStates] = useState(false);
    const [stateSearch, setStateSearch] = useState('');


    const [districtOptions, setDistrictOptions] = useState([]);
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [selectedDistrictId, setSelectedDistrictId] = useState('');
    const [districtModalVisible, setDistrictModalVisible] = useState(false);
    const [loadingDistricts, setLoadingDistricts] = useState(false);
    const [districtSearch, setDistrictSearch] = useState('');



    const [calendarVisible, setCalendarVisible] = useState(false);
    const [calendarMonth, setCalendarMonth] = useState(new Date(2000, 0, 1));
    const [selectedDob, setSelectedDob] = useState(null);


    const [dpdpVisible, setDpdpVisible] = useState(false);
    const [consentContent, setConsentContent] = useState('');
    const [consentLoading, setConsentLoading] = useState(false);

    const [isAgreed, setIsAgreed] = useState(false);
    const [isDpdpSigned, setIsDpdpSigned] = useState(false);
    const [showSignaturePad, setShowSignaturePad] = useState(false);

    const signatureRef = useRef(null);
    const signatureActionsRef = useRef(null);

    // Language
    const [selectedLanguage, setSelectedLanguage] = useState('English');

    const t = (key) =>
        REGISTRATION_TRANSLATIONS[selectedLanguage]?.[key] ??
        REGISTRATION_TRANSLATIONS.English[key] ??
        key;

    const getTranslatedOption = (type, value) => {
        const translations = REGISTRATION_TRANSLATIONS[selectedLanguage];

        if (type === 'location') {
            return translations.locations?.[value] || value;
        }

        if (type === 'category') {
            return translations.categories?.[value] || value;
        }

        if (type === 'gender') {
            return translations[value.toLowerCase()] || value;
        }

        return value;
    };

    // Load saved language
    useEffect(() => {
        const loadLanguage = async () => {
            try {
                const savedLanguage = await AsyncStorage.getItem('selectedLanguage');

                if (REGISTRATION_TRANSLATIONS[savedLanguage]) {
                    setSelectedLanguage(savedLanguage);
                }
            } catch (error) {
                console.log('Error loading language:', error);
            }
        };

        loadLanguage();
    }, []);


    useEffect(() => {
        fetchPreferredLocations();
        fetchWorkCategories();
        fetchGenderOptions();
        fetchStates();
        fetchDistricts();
    }, []);





    const fetchDpdpConsent = async () => {
        try {
            setConsentLoading(true);

            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/ddl',
                {
                    Op: 113,
                    Param1: '',
                    Param2: '',
                    Param3: '',
                    Param4: '',
                    Param5: '',
                    Param6: '',
                    Param7: '',
                    Worker_PayrollCode: '',
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 30000,
                }
            );

            console.log('DPDP Consent Response:', response.data);

            if (
                response.data?.Status === true &&
                response.data?.Data?.length > 0
            ) {
                const consentData = response.data.Data[0];

                setConsentContent(consentData.Name || '');
                setConsentCode(consentData.Id || consentData.Code || '');

                setIsAgreed(false);
                setIsDpdpSigned(false);
                setShowSignaturePad(false);

                setDpdpVisible(true);
            } else {
                Alert.alert(
                    'Error',
                    response.data?.Message || 'Unable to load DPDP consent.'
                );
            }
        } catch (error) {
            console.log(
                'DPDP API Error:',
                error.response?.data || error.message
            );

            Alert.alert('Error', 'Unable to load DPDP consent.');
        } finally {
            setConsentLoading(false);
        }
    };

    const handleDpdpAgree = async () => {
        if (!isAgreed) {
            Alert.alert('Consent Required', 'Please accept the terms and conditions.');
            return;
        }

        if (!isDpdpSigned) {
            Alert.alert('Signature Required', 'Please provide your signature.');
            return;
        }

        if (!workerCode) {
            Alert.alert('Error', 'Worker code is missing.');
            return;
        }

        if (!consentCode) {
            Alert.alert('Error', 'Consent code is missing.');
            return;
        }

        try {
            setConsentSubmitLoading(true);

            const signatureBase64 = await captureRef(signatureRef.current, {
                format: 'png',
                quality: 1,
                result: 'base64',
            });

            const payload = {
                Op:1,
                Domain_Code: 'B2B',
                Worker_GCCode: workerCode,
                Worker_Name: name.trim(),
                ConsentCode: consentCode,
                SignatureBase64: signatureBase64,
                CollectionChannel: 'GRANTED',
                EventType: 'MOBILE',
                ConsentStatus: 'ACTIVE',
                DeviceInfo: `${Platform.OS} ${Platform.Version}`,
                DeviceIp: '',
            };

            console.log('DPDP Consent Payload:', payload);

            const response = await axios.post(
                API.CONSENT,
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 30000,
                }
            );

            console.log('DPDP Consent Submit Response:', response.data);

            const responseData = Array.isArray(response.data?.Data)
                ? response.data.Data[0]
                : response.data?.Data;

            const isSuccess =
                response.data?.Status === true ||
                response.data?.Status === 1 ||
                responseData?.Status === true ||
                responseData?.Status === 1;

            if (isSuccess) {
                setDpdpVisible(false);

                Alert.alert(
                    'Success',
                    response.data?.Message || 'Consent submitted successfully.',
                    [
                        {
                            text: 'OK',
                            onPress: () => navigation.replace('NewLoginScreen'),
                        },
                    ]
                );
            } else {
                Alert.alert(
                    'Consent Failed',
                    response.data?.Message || 'Unable to submit consent.'
                );
            }

        } catch (error) {
            console.log(
                'DPDP Consent Submit Error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Error',
                error.response?.data?.Message ||
                'Unable to submit consent. Please try again.'
            );
        } finally {
            setConsentSubmitLoading(false);
        }
    };


    const MONTH_NAMES = [
        'January', 'February', 'March', 'April',
        'May', 'June', 'July', 'August',
        'September', 'October', 'November', 'December',
    ];

    const formatDob = date => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${day}/${month}/${date.getFullYear()}`;
    };

    const getDaysInMonth = (year, month) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year, month) => {
        return new Date(year, month, 1).getDay();
    };

    const changeCalendarMonth = direction => {
        setCalendarMonth(prev =>
            new Date(
                prev.getFullYear(),
                prev.getMonth() + direction,
                1,
            ),
        );
    };

    const selectCalendarDate = day => {
        const date = new Date(
            calendarMonth.getFullYear(),
            calendarMonth.getMonth(),
            day,
        );

        if (date > new Date()) return;

        setSelectedDob(date);
    };

    const confirmDob = () => {
        if (!selectedDob) {
            return;
        }

        const formattedDate = formatDob(selectedDob);

        setDob(formattedDate);
        setCalendarVisible(false);

        console.log('Selected DOB:', formattedDate);
    };



    const fetchPreferredLocations = async () => {
        try {
            setLoadingLocations(true);

            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/ddl',
                {
                    Op: 9,
                    Param1: '',
                    Param2: '',
                    Param3: '',
                    Param4: '',
                    Param5: '',
                    Param6: '',
                    Param7: '',
                    Worker_PayrollCode: '',
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (response.data?.Status === true) {
                setPreferredLocations(response.data.Data || []);
            } else {
                setPreferredLocations([]);
            }
        } catch (error) {
            console.log(
                'Preferred Location API Error:',
                error.response?.data || error.message,
            );
            setPreferredLocations([]);
        } finally {
            setLoadingLocations(false);
        }
    };

    const fetchWorkCategories = async () => {
        try {
            setLoadingWorkCategories(true);

            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/ddl',
                {
                    Op: 112,
                    Param1: '',
                    Param2: '',
                    Param3: '',
                    Param4: '',
                    Param5: '',
                    Param6: '',
                    Param7: '',
                    Worker_PayrollCode: '',
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (response.data?.Status === true) {
                setWorkCategories(response.data.Data || []);
            } else {
                setWorkCategories([]);
            }
        } catch (error) {
            console.log(
                'Work Category API Error:',
                error.response?.data || error.message,
            );
            setWorkCategories([]);
        } finally {
            setLoadingWorkCategories(false);
        }
    };


    const fetchGenderOptions = async () => {
        try {
            setLoadingGender(true);

            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/ddl',
                {
                    Op: 6,
                    Param1: '',
                    Param2: '',
                    Param3: '',
                    Param4: '',
                    Param5: '',
                    Param6: '',
                    Param7: '',
                    Worker_PayrollCode: '',
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (response.data?.Status === true) {
                setGenderOptions(response.data.Data || []);
            } else {
                setGenderOptions([]);
            }
        } catch (error) {
            console.log(
                'Gender API Error:',
                error.response?.data || error.message,
            );
            setGenderOptions([]);
        } finally {
            setLoadingGender(false);
        }
    };

    const fetchStates = async () => {
        try {
            setLoadingStates(true);

            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/ddl',
                {
                    Op: 8,
                    Param1: '',
                    Param2: '',
                    Param3: '',
                    Param4: '',
                    Param5: '',
                    Param6: '',
                    Param7: '',
                    Worker_PayrollCode: '',
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (response.data?.Status === true) {
                setStateOptions(response.data.Data || []);
            } else {
                setStateOptions([]);
            }
        } catch (error) {
            console.log(
                'State API Error:',
                error.response?.data || error.message,
            );
            setStateOptions([]);
        } finally {
            setLoadingStates(false);
        }
    };


    const fetchDistricts = async () => {

        try {
            setLoadingDistricts(true);

            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/ddl',
                {
                    Op: 9,
                    Param1: "",
                    Param2: '',
                    Param3: '',
                    Param4: '',
                    Param5: '',
                    Param6: '',
                    Param7: '',
                    Worker_PayrollCode: '',
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (response.data?.Status === true) {
                setDistrictOptions(response.data.Data || []);
            } else {
                setDistrictOptions([]);
            }
        } catch (error) {
            console.log(
                'District API Error:',
                error.response?.data || error.message,
            );
            setDistrictOptions([]);
        } finally {
            setLoadingDistricts(false);
        }
    };

    // Save language
    const handleLanguageChange = async (language) => {
        setSelectedLanguage(language);

        try {
            await AsyncStorage.setItem('selectedLanguage', language);
        } catch (error) {
            console.log('Error saving language:', error);
        }

        setLanguageModalVisible(false);
    };

    // Dropdown options
    const getDropdownOptions = () => {
        switch (activeDropdown) {
            case 'location':
                return PREFERRED_LOCATIONS;
            case 'category':
                return WORK_CATEGORIES;
            case 'state':
                return STATE_OPTIONS;
            case 'district':
                return DISTRICT_OPTIONS[state] || [];
            default:
                return [];
        }
    };

    const openDropdown = (type) => {
        if (type === 'district' && !state) {
            Alert.alert(t('requiredFields'), t('selectStateFirst'));
            return;
        }

        setActiveDropdown(type);
        setDropdownSearch('');
        setDropdownVisible(true);
    };

    const handleDropdownSelect = (value) => {
        switch (activeDropdown) {
            case 'location':
                setPreferredLocation(value);
                break;
            case 'category':
                setWorkCategory(value);
                break;
            case 'state':
                setState(value);
                setDistrict('');
                break;
            case 'district':
                setDistrict(value);
                break;
            default:
                break;
        }

        setDropdownVisible(false);
        setDropdownSearch('');
    };

    // OTP sending - TEST MODE ONLY
    const handleSendOtp = async () => {
        if (mobile.length !== 10) {
            Alert.alert(t('invalidNumber'), t('validMobile'));
            return;
        }



        setOtpLoading(true);

        try {
            const payload = {
                Type: 1,
                Op: 2,
                Mobile: mobile,
                OTP: '',
                username: '',
                password: '',
                macaddress: '',
                ipaddress: '',
                lat: '',
                Long: '',
            };

            const response = await axios.post(
                API.OTP_GENERATE,
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 30000,
                }
            );

            console.log('OTP Generate Response:', response.data);

            if (response.data?.Data?.Status === 1) {
                setOtpModalVisible(true);
                const generatedOtp = String(
                    response.data?.Data?.OTP || ''
                ).trim();
                setOtp(['', '', '', '']);
                await showOtpNotification(generatedOtp);

                Alert.alert(
                    'OTP generated successfully'
                );
            } else {
                Alert.alert(
                    'Failed',
                    response.data?.Message || 'Unable to generate OTP'
                );
            }

        } catch (error) {
            console.log('OTP API Error:', error.response?.data || error.message);

            Alert.alert(
                'Error',
                error.response?.data?.Message || 'Something went wrong. Please try again.'
            );
        } finally {
            setOtpLoading(false);
        }
    };


    const showOtpNotification = async (otpValue) => {
        try {
            // Request notification permission
            await notifee.requestPermission();

            let notificationConfig = {};

            if (Platform.OS === 'android') {
                // Create Android notification channel
                const channelId = await notifee.createChannel({
                    id: 'otp-notification',
                    name: 'OTP Notifications',
                    importance: AndroidImportance.HIGH,
                    sound: 'default',
                });

                notificationConfig = {
                    android: {
                        channelId,
                        pressAction: {
                            id: 'default',
                        },
                    },
                };
            } else if (Platform.OS === 'ios') {
                notificationConfig = {
                    ios: {
                        sound: 'default',
                        foregroundPresentationOptions: {
                            alert: true,
                            badge: false,
                            sound: true,
                        },
                    },
                };
            }

            // Display native system notification
            await notifee.displayNotification({
                title: 'Login OTP',
                body: `Your OTP is ${otpValue}. Do not share it with anyone.`,
                ...notificationConfig,
            });

        } catch (error) {
            console.log('OTP Notification Error:', error);
        }
    };

    // OTP verification - TEST MODE ONLY
    const handleVerifyOtp = async () => {
        if (!/^[0-9]{4}$/.test(otp)) {
            Alert.alert(t('requiredFields'), t('otpRequired'));
            return;
        }

        if (otpLoading) return;

        setOtpLoading(true);

        try {
            const payload = {
                Op: 1,
                Mobile: mobile,
                OTP: Number(otp),
                VerificationType: 1,
            };

            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/OTPVerification',
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 30000,
                }
            );

            console.log('OTP Verification Response:', response.data);



            const verificationData = Array.isArray(response.data)
                ? response.data[0]
                : response.data;

            if (verificationData?.Status === true) {
                setMobileVerified(true);
                setOtpModalVisible(false);
                setOtp('');

                Alert.alert(
                    t('success'),
                    verificationData?.Message || t('otpSuccess')
                );
            } else {
                Alert.alert(
                    t('requiredFields'),
                    verificationData?.Message ||
                    response.data?.Message ||
                    t('invalidOtp')
                );
            }
        } catch (error) {
            console.log(
                'OTP Verification API Error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Error',
                error.response?.data?.Message ||
                'OTP verification failed. Please try again.'
            );
        } finally {
            setOtpLoading(false);
        }
    };

    // Validate DOB
    const isValidDate = (dateString) => {
        if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
            return false;
        }

        const [day, month, year] = dateString.split('/').map(Number);
        const date = new Date(year, month - 1, day);

        return (
            date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day &&
            date <= new Date()
        );
    };

    // Create Account validation
    const handleCreateAccount = async () => {
        // Validate required fields
        if (
            !name.trim() ||
            !mobile.trim() ||
            !email.trim() ||
            !dob.trim() ||
            !genderId ||
            !preferredLocationId ||
            !selectedWorkCategoryId ||
            !selectedStateId ||
            !selectedDistrictId ||
            !pinCode.trim() ||
            !fullAddress.trim()
        ) {
            Alert.alert(t('requiredFields'), t('fillRequired'));
            return;
        }

        if (!/^[0-9]{10}$/.test(mobile)) {
            Alert.alert(t('requiredFields'), t('invalidMobile'));
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            Alert.alert(t('requiredFields'), t('invalidEmail'));
            return;
        }

        if (!isValidDate(dob)) {
            Alert.alert(t('requiredFields'), t('invalidDob'));
            return;
        }

        if (!/^[0-9]{6}$/.test(pinCode)) {
            Alert.alert(t('requiredFields'), t('invalidPin'));
            return;
        }

        if (!mobileVerified) {
            Alert.alert(t('requiredFields'), t('mobileNotVerified'));
            return;
        }

        if (!declarationAccepted) {
            Alert.alert(t('requiredFields'), t('acceptDeclaration'));
            return;
        }

        if (accountLoading) return;

        const payload = {
            Op: 1,
            FullName: name.trim(),
            MobileNumber: mobile,
            EmailID: email.trim(),
            DateOfBirth: dob,
            Gender: genderId,
            PreferredWorkLocation: preferredLocationId,
            WorkCategoryID: selectedWorkCategoryId,
            StateId: selectedStateId,
            CityId: selectedDistrictId,
            PINCode: pinCode,
            Address: fullAddress.trim(),
            ReferalCode: 'GP000006',
        };

        console.log('Worker Registration Payload:', payload);

        setAccountLoading(true);

        try {
            const response = await axios.post(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/WorkerRegistration',
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 30000,
                }
            );

            console.log('Worker Registration Response:', response.data);

            const registrationData = Array.isArray(response.data?.Data)
                ? response.data.Data[0]
                : response.data;

            if (

                registrationData?.Status === 1
            ) {
                const workerCode = registrationData?.Worker_GCCode;
                setWorkerCode(workerCode);
                await fetchDpdpConsent();
            } else {
                Alert.alert(
                    'Registration Failed',
                    registrationData?.Message || 'Unable to complete registration.'
                );
            }

        } catch (error) {
            console.log(
                'Worker Registration API Error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Error',
                error.response?.data?.Message ||
                'Something went wrong. Please try again.'
            );
        } finally {
            setAccountLoading(false);
        }
    };

    const filteredOptions = getDropdownOptions().filter(item =>
        item.toLowerCase().includes(dropdownSearch.trim().toLowerCase()),
    );

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <StatusBar
                barStyle="light-content"
                translucent
                backgroundColor="transparent"
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* HERO */}
                <View style={styles.hero}>
                    <View style={styles.heroOverlay} />

                    <TouchableOpacity
                        style={styles.langBtn}
                        activeOpacity={0.8}
                        onPress={() => setLanguageModalVisible(true)}
                    >
                        <Text style={styles.langBtnText}>
                            {selectedLanguage === 'English'
                                ? 'EN'
                                : selectedLanguage === 'Hindi'
                                    ? 'हि'
                                    : 'বাং'}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.heroContent}>
                        <View style={styles.logoBadge}>
                            <Image
                                source={require('../../assets/genlogo.png')}
                                style={{ height: 60, width: 60 }}
                                resizeMode="contain"
                            />
                        </View>

                        <Text style={styles.heroTitle}>
                            {t('createAccountTitle')}
                        </Text>

                        <Text style={styles.heroSubtitle}>
                            {t('subtitle')}
                        </Text>
                    </View>
                </View>

                {/* FORM CARD */}
                <View style={styles.formCard}>
                    {/* Full Name */}
                    <Text style={styles.label}>{t('fullName')} *</Text>

                    <View style={styles.inputRow}>
                        <Image
                            source={require('../../assets/person-outline.png')}
                            style={styles.inputIcon}
                            resizeMode="contain"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder={t('enterFullName')}
                            placeholderTextColor="#A7B4B6"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    {/* Mobile */}
                    <Text style={styles.label}>{t('mobile')} *</Text>

                    <View style={styles.inputRow}>
                        <Text style={styles.countryCode}>+91</Text>

                        <TextInput
                            style={styles.input}
                            placeholder={t('enterMobile')}
                            placeholderTextColor="#A7B4B6"
                            keyboardType="number-pad"
                            maxLength={10}
                            value={mobile}
                            editable={!mobileVerified}
                            onChangeText={(value) => {
                                setMobile(value.replace(/[^0-9]/g, ''));
                                setMobileVerified(false);
                                setGeneratedOtp('');
                            }}
                        />
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.verifyMobileButton,
                            mobileVerified && styles.verifiedButton,
                        ]}
                        activeOpacity={0.8}
                        disabled={mobileVerified}
                        onPress={handleSendOtp}
                    >
                        {otpLoading ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <ActivityIndicator size="small" color="#047282" />
                                <Text style={[styles.verifyMobileText, { marginLeft: 8 }]}>
                                    Sending OTP...
                                </Text>
                            </View>
                        ) : (
                            <Text style={styles.verifyMobileText}>
                                {mobileVerified
                                    ? `✓ ${t('verified')}`
                                    : t('verifyMobile')}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {/* Email */}
                    <Text style={styles.label}>{t('email')} *</Text>

                    <View style={styles.inputRow}>
                        <Image
                            source={require('../../assets/mail.png')}
                            style={styles.inputIcon}
                            resizeMode="contain"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder={t('enterEmail')}
                            placeholderTextColor="#A7B4B6"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                        />
                    </View>

                    {/* DOB */}
                    <Text style={styles.label}>{t('dob')} *</Text>

                    <TouchableOpacity
                        style={styles.inputRow}
                        activeOpacity={0.8}
                        onPress={() => {
                            let initialDate = new Date(2000, 0, 1);

                            if (dob) {
                                const [day, month, year] = dob.split('/').map(Number);
                                initialDate = new Date(year, month - 1, day);
                            }

                            setSelectedDob(initialDate);
                            setCalendarMonth(
                                new Date(
                                    initialDate.getFullYear(),
                                    initialDate.getMonth(),
                                    1,
                                ),
                            );
                            setCalendarVisible(true);
                        }}
                    >
                        <Image
                            source={require('../../assets/schedule.png')}
                            style={styles.inputIcon}
                            resizeMode="contain"
                        />

                        <Text
                            style={[
                                styles.input,
                                !dob && { color: '#A7B4B6' },
                            ]}
                        >
                            {dob || t('datePlaceholder')}
                        </Text>

                        <Image
                            source={require('../../assets/chevron-down.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                    {/* Gender */}
                    <Text style={styles.label}>{t('gender')} *</Text>

                    <TouchableOpacity
                        style={styles.inputRow}
                        activeOpacity={0.8}
                        onPress={() => setGenderModalVisible(true)}
                    >
                        <Text
                            style={[
                                styles.input,
                                !gender && { color: '#A7B4B6' },
                            ]}
                        >
                            {gender || 'Select Gender'}
                        </Text>

                        <Image
                            source={require('../../assets/chevron-down.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                    {/* Preferred Work Location */}
                    <Text style={styles.label}>
                        {t('preferredLocation')} *
                    </Text>

                    <TouchableOpacity
                        style={styles.inputRow}
                        activeOpacity={0.8}
                        onPress={() => setPreferredLocationModalVisible(true)}
                    >
                        <Image
                            source={require('../../assets/location.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />

                        <Text
                            style={[
                                styles.input,
                                !preferredLocation && { color: '#A7B4B6' },
                            ]}
                        >
                            {preferredLocation || 'Select preferred location'}
                        </Text>

                        <Image
                            source={require('../../assets/chevron-down.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                    {/* Work Category */}
                    <Text style={styles.label}>
                        {t('workCategory')} *
                    </Text>

                    {/* Work Category */}


                    <TouchableOpacity
                        style={styles.inputRow}
                        activeOpacity={0.8}
                        onPress={() => setWorkCategoryModalVisible(true)}
                    >
                        <Image
                            source={require('../../assets/school-outline.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />

                        <Text
                            style={[
                                styles.input,
                                !selectedWorkCategory && { color: '#A7B4B6' },
                            ]}
                        >
                            {selectedWorkCategory || 'Select work category'}
                        </Text>

                        <Image
                            source={require('../../assets/chevron-down.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                    {/* State */}
                    <Text style={styles.label}>{t('state')} *</Text>

                    <TouchableOpacity
                        style={styles.inputRow}
                        activeOpacity={0.8}
                        onPress={() => setStateModalVisible(true)}
                    >
                        <Text
                            style={[
                                styles.input,
                                !selectedState && { color: '#A7B4B6' },
                            ]}
                        >
                            {selectedState || 'Select State'}
                        </Text>

                        <Image
                            source={require('../../assets/chevron-down.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>
                    {/* District */}
                    <Text style={styles.label}>{t('district')} *</Text>

                    {/* District */}


                    <TouchableOpacity
                        style={[
                            styles.inputRow,
                            !selectedStateId && { opacity: 0.5 },
                        ]}
                        activeOpacity={0.8}
                        disabled={!selectedStateId}
                        onPress={() => setDistrictModalVisible(true)}
                    >
                        <Text
                            style={[
                                styles.input,
                                !selectedDistrict && { color: '#A7B4B6' },
                            ]}
                        >
                            {selectedDistrict || 'Select District'}
                        </Text>

                        <Image
                            source={require('../../assets/chevron-down.png')}
                            style={[styles.inputIcon, { tintColor: '#8A9698' }]}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                    {/* PIN Code */}
                    <Text style={styles.label}>{t('pinCode')} *</Text>

                    <View style={styles.inputRow}>
                        <TextInput
                            style={styles.input}
                            placeholder={t('enterPinCode')}
                            placeholderTextColor="#A7B4B6"
                            keyboardType="number-pad"
                            maxLength={6}
                            value={pinCode}
                            onChangeText={value =>
                                setPinCode(value.replace(/[^0-9]/g, ''))
                            }
                        />
                    </View>

                    {/* Full Address */}
                    <Text style={styles.label}>{t('fullAddress')} *</Text>

                    <View style={[styles.inputRow, styles.addressInputRow]}>
                        <TextInput
                            style={[styles.input, styles.addressInput]}
                            placeholder={t('enterAddress')}
                            placeholderTextColor="#A7B4B6"
                            value={fullAddress}
                            onChangeText={setFullAddress}
                            multiline
                            textAlignVertical="top"
                        />
                    </View>

                    {/* Declaration */}
                    <Text style={styles.label}>{t('declaration')}</Text>

                    <TouchableOpacity
                        style={styles.declarationRow}
                        activeOpacity={0.8}
                        onPress={() =>
                            setDeclarationAccepted(!declarationAccepted)
                        }
                    >
                        <View
                            style={[
                                styles.checkbox,
                                declarationAccepted && styles.checkboxSelected,
                            ]}
                        >
                            {declarationAccepted && (
                                <Text style={styles.checkboxTick}>✓</Text>
                            )}
                        </View>

                        <Text style={styles.declarationText}>
                            {t('declarationText')}
                        </Text>
                    </TouchableOpacity>

                    {/* Create Account */}
                    <TouchableOpacity
                        style={styles.primaryButton}
                        activeOpacity={0.85}
                        disabled={accountLoading}
                        onPress={handleCreateAccount}
                    >
                        {accountLoading ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <ActivityIndicator size="small" color="#FFFFFF" />
                                <Text style={[styles.primaryButtonText, { marginLeft: 10 }]}>
                                    Please wait...
                                </Text>
                            </View>
                        ) : (
                            <Text style={styles.primaryButtonText}>
                                {t('createButton')}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {/* Sign In */}
                    <View style={styles.signinRow}>
                        <Text style={styles.signinText}>
                            {t('alreadyAccount')}
                        </Text>

                        <TouchableOpacity activeOpacity={0.7}>
                            <Text style={styles.signinLink}>
                                {' '}{t('signIn')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* LANGUAGE MODAL */}
            <Modal
                visible={languageModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setLanguageModalVisible(false)}
            >
                <View style={styles.modalBackdrop}>
                    <TouchableOpacity
                        style={StyleSheet.absoluteFillObject}
                        activeOpacity={1}
                        onPress={() => setLanguageModalVisible(false)}
                    />

                    <View style={styles.languageSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {t('chooseLanguage')}
                            </Text>

                            <TouchableOpacity
                                onPress={() => setLanguageModalVisible(false)}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={styles.closeIcon}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        {LANGUAGES.map(lang => {
                            const selected = selectedLanguage === lang.key;

                            return (
                                <TouchableOpacity
                                    key={lang.key}
                                    style={[
                                        styles.languageItem,
                                        selected && styles.languageItemSelected,
                                    ]}
                                    activeOpacity={0.8}
                                    onPress={() => handleLanguageChange(lang.key)}
                                >
                                    <View style={styles.languageIconBox}>
                                        <Text style={styles.languageIconText}>
                                            {lang.code}
                                        </Text>
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <Text
                                            style={[
                                                styles.languageLabel,
                                                selected && styles.languageLabelSelected,
                                            ]}
                                        >
                                            {lang.label}
                                        </Text>

                                        <Text style={styles.languageNative}>
                                            {lang.native}
                                        </Text>
                                    </View>

                                    {selected && (
                                        <View style={styles.languageCheck}>
                                            <Text style={styles.languageCheckText}>
                                                ✓
                                            </Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </Modal>

            <Modal
                visible={preferredLocationModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setPreferredLocationModalVisible(false)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.languageSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Select Preferred Location
                            </Text>

                            <TouchableOpacity
                                onPress={() => setPreferredLocationModalVisible(false)}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={{
                                        height: 20,
                                        width: 20,
                                        tintColor: '#6B7A7C',
                                    }}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.locationSearchContainer}>
                            <Image
                                source={require('../../assets/search.png')}
                                style={styles.locationSearchIcon}
                                resizeMode="contain"
                            />

                            <TextInput
                                style={styles.locationSearchInput}
                                placeholder="Search location..."
                                placeholderTextColor="#A7B4B6"
                                value={locationSearch}
                                onChangeText={setLocationSearch}
                                autoCorrect={false}
                            />

                            {locationSearch.length > 0 && (
                                <TouchableOpacity onPress={() => setLocationSearch('')}>
                                    <Text style={styles.locationSearchClear}>✕</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {loadingLocations ? (
                            <ActivityIndicator size="small" color="#047282" />
                        ) : (

                            <ScrollView
                                style={{ maxHeight: 350 }}
                                showsVerticalScrollIndicator={false}
                            >
                                {preferredLocations
                                    .filter(item =>
                                        item.Name.toLowerCase().includes(locationSearch.trim().toLowerCase())
                                    )
                                    .map(item => (
                                        <TouchableOpacity
                                            key={item.Id}
                                            style={styles.languageItem}
                                            activeOpacity={0.8}
                                            onPress={() => {
                                                setPreferredLocation(item.Name);
                                                setPreferredLocationId(item.Id);
                                                setLocationSearch('');
                                                setPreferredLocationModalVisible(false);
                                            }}
                                        >
                                            <Text style={styles.languageLabel}>
                                                {item.Name}
                                            </Text>

                                            {preferredLocationId === item.Id && (
                                                <Text style={{ color: '#047282', fontWeight: '700' }}>
                                                    ✓
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}

                                {preferredLocations.filter(item =>
                                    item.Name.toLowerCase().includes(locationSearch.trim().toLowerCase())
                                ).length === 0 && (
                                        <Text style={styles.noLocationText}>
                                            No locations found
                                        </Text>
                                    )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>


            <Modal
                visible={workCategoryModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setWorkCategoryModalVisible(false)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.languageSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Select Work Category
                            </Text>

                            <TouchableOpacity
                                onPress={() => {
                                    setWorkCategoryModalVisible(false);
                                    setWorkCategorySearch('');
                                }}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={{
                                        height: 20,
                                        width: 20,
                                        tintColor: '#6B7A7C',
                                    }}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Search */}
                        <View style={styles.locationSearchContainer}>
                            <TextInput
                                style={styles.locationSearchInput}
                                placeholder="Search work category..."
                                placeholderTextColor="#A7B4B6"
                                value={workCategorySearch}
                                onChangeText={setWorkCategorySearch}
                                autoCorrect={false}
                            />

                            {workCategorySearch.length > 0 && (
                                <TouchableOpacity
                                    onPress={() => setWorkCategorySearch('')}
                                >
                                    <Text style={styles.locationSearchClear}>✕</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {loadingWorkCategories ? (
                            <ActivityIndicator size="small" color="#047282" />
                        ) : (
                            <ScrollView
                                style={{ maxHeight: 350 }}
                                showsVerticalScrollIndicator={false}
                            >
                                {workCategories
                                    .filter(item =>
                                        item.Name.toLowerCase().includes(
                                            workCategorySearch.trim().toLowerCase()
                                        )
                                    )
                                    .map(item => (
                                        <TouchableOpacity
                                            key={item.Id}
                                            style={styles.languageItem}
                                            activeOpacity={0.8}
                                            onPress={() => {
                                                setSelectedWorkCategory(item.Name);
                                                setSelectedWorkCategoryId(item.Id);
                                                setWorkCategorySearch('');
                                                setWorkCategoryModalVisible(false);
                                            }}
                                        >
                                            <Text style={styles.languageLabel}>
                                                {item.Name}
                                            </Text>

                                            {selectedWorkCategoryId === item.Id && (
                                                <Text
                                                    style={{
                                                        color: '#047282',
                                                        fontWeight: '700',
                                                    }}
                                                >
                                                    ✓
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}

                                {workCategories.filter(item =>
                                    item.Name.toLowerCase().includes(
                                        workCategorySearch.trim().toLowerCase()
                                    )
                                ).length === 0 && (
                                        <Text style={styles.noLocationText}>
                                            No work categories found
                                        </Text>
                                    )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>


            <Modal
                visible={districtModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    setDistrictModalVisible(false);
                    setDistrictSearch('');
                }}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.languageSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Select District
                            </Text>

                            <TouchableOpacity
                                onPress={() => {
                                    setDistrictModalVisible(false);
                                    setDistrictSearch('');
                                }}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={{
                                        height: 20,
                                        width: 20,
                                        tintColor: '#6B7A7C',
                                    }}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.locationSearchContainer}>
                            <TextInput
                                style={styles.locationSearchInput}
                                placeholder="Search district..."
                                placeholderTextColor="#A7B4B6"
                                value={districtSearch}
                                onChangeText={setDistrictSearch}
                                autoCorrect={false}
                            />

                            {districtSearch.length > 0 && (
                                <TouchableOpacity
                                    onPress={() => setDistrictSearch('')}
                                >
                                    <Text style={styles.locationSearchClear}>✕</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {loadingDistricts ? (
                            <ActivityIndicator size="small" color="#047282" />
                        ) : (
                            <ScrollView
                                style={{ maxHeight: 350 }}
                                keyboardShouldPersistTaps="handled"
                                showsVerticalScrollIndicator={false}
                            >
                                {districtOptions
                                    .filter(item =>
                                        item.Name.toLowerCase().includes(
                                            districtSearch.trim().toLowerCase()
                                        )
                                    )
                                    .map(item => (
                                        <TouchableOpacity
                                            key={item.Id}
                                            style={styles.languageItem}
                                            activeOpacity={0.8}
                                            onPress={() => {
                                                setSelectedDistrict(item.Name);
                                                setSelectedDistrictId(item.Id);
                                                setDistrictSearch('');
                                                setDistrictModalVisible(false);
                                            }}
                                        >
                                            <Text style={styles.languageLabel}>
                                                {item.Name}
                                            </Text>

                                            {selectedDistrictId === item.Id && (
                                                <Text
                                                    style={{
                                                        color: '#047282',
                                                        fontWeight: '700',
                                                    }}
                                                >
                                                    ✓
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}

                                {districtOptions.filter(item =>
                                    item.Name.toLowerCase().includes(
                                        districtSearch.trim().toLowerCase()
                                    )
                                ).length === 0 && (
                                        <Text style={styles.noLocationText}>
                                            No districts found
                                        </Text>
                                    )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>

            <Modal
                visible={stateModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    setStateModalVisible(false);
                    setStateSearch('');
                }}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.languageSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Select State
                            </Text>

                            <TouchableOpacity
                                onPress={() => {
                                    setStateModalVisible(false);
                                    setStateSearch('');
                                }}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={{
                                        height: 20,
                                        width: 20,
                                        tintColor: '#6B7A7C',
                                    }}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Search */}
                        <View style={styles.locationSearchContainer}>
                            <TextInput
                                style={styles.locationSearchInput}
                                placeholder="Search state..."
                                placeholderTextColor="#A7B4B6"
                                value={stateSearch}
                                onChangeText={setStateSearch}
                                autoCorrect={false}
                            />

                            {stateSearch.length > 0 && (
                                <TouchableOpacity
                                    onPress={() => setStateSearch('')}
                                >
                                    <Text style={styles.locationSearchClear}>✕</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {loadingStates ? (
                            <ActivityIndicator size="small" color="#047282" />
                        ) : (
                            <ScrollView
                                style={{ maxHeight: 350 }}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                            >
                                {stateOptions
                                    .filter(item =>
                                        item.Name.toLowerCase().includes(
                                            stateSearch.trim().toLowerCase()
                                        )
                                    )
                                    .map(item => (
                                        <TouchableOpacity
                                            key={item.Id}
                                            style={styles.languageItem}
                                            activeOpacity={0.8}
                                            onPress={() => {
                                                setSelectedState(item.Name);
                                                setSelectedStateId(item.Id);
                                                setStateSearch('');
                                                setStateModalVisible(false);
                                            }}
                                        >
                                            <Text style={styles.languageLabel}>
                                                {item.Name}
                                            </Text>

                                            {selectedStateId === item.Id && (
                                                <Text
                                                    style={{
                                                        color: '#047282',
                                                        fontWeight: '700',
                                                    }}
                                                >
                                                    ✓
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}

                                {stateOptions.filter(item =>
                                    item.Name.toLowerCase().includes(
                                        stateSearch.trim().toLowerCase()
                                    )
                                ).length === 0 && (
                                        <Text style={styles.noLocationText}>
                                            No states found
                                        </Text>
                                    )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>

            <Modal
                visible={genderModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setGenderModalVisible(false)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.languageSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Select Gender
                            </Text>

                            <TouchableOpacity
                                onPress={() => setGenderModalVisible(false)}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={{
                                        height: 20,
                                        width: 20,
                                        tintColor: '#6B7A7C',
                                    }}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        {loadingGender ? (
                            <ActivityIndicator size="small" color="#047282" />
                        ) : (
                            genderOptions.map(item => (
                                <TouchableOpacity
                                    key={item.Id}
                                    style={styles.languageItem}
                                    activeOpacity={0.8}
                                    onPress={() => {
                                        setGender(item.Name);
                                        setGenderId(item.Id);
                                        setGenderModalVisible(false);
                                    }}
                                >
                                    <Text style={styles.languageLabel}>
                                        {item.Name}
                                    </Text>

                                    {genderId === item.Id && (
                                        <Text
                                            style={{
                                                color: '#047282',
                                                fontWeight: '700',
                                            }}
                                        >
                                            ✓
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            ))
                        )}
                    </View>
                </View>
            </Modal>

            <Modal
                visible={calendarVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setCalendarVisible(false)}
            >
                <View style={styles.calendarBackdrop}>
                    <View style={styles.calendarContainer}>

                        {/* Header */}
                        <View style={styles.calendarHeader}>
                            <Text style={styles.calendarTitle}>
                                Select Date of Birth
                            </Text>

                            <TouchableOpacity
                                onPress={() => setCalendarVisible(false)}
                            >
                                <Text style={styles.calendarClose}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Month Navigation */}
                        <View style={styles.monthHeader}>
                            <TouchableOpacity
                                onPress={() => changeCalendarMonth(-1)}
                            >
                                <Text style={styles.monthArrow}>‹</Text>
                            </TouchableOpacity>

                            <Text style={styles.monthTitle}>
                                {MONTH_NAMES[calendarMonth.getMonth()]}{' '}
                                {calendarMonth.getFullYear()}
                            </Text>

                            <TouchableOpacity
                                disabled={
                                    calendarMonth.getFullYear() === new Date().getFullYear() &&
                                    calendarMonth.getMonth() === new Date().getMonth()
                                }
                                onPress={() => changeCalendarMonth(1)}
                            >
                                <Text style={styles.monthArrow}>›</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Week Days */}
                        <View style={styles.calendarGrid}>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <View key={day} style={styles.calendarDayCell}>
                                    <Text style={styles.weekDayText}>{day}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Calendar Dates */}
                        <View style={styles.calendarGrid}>
                            {Array.from({
                                length: getFirstDayOfMonth(
                                    calendarMonth.getFullYear(),
                                    calendarMonth.getMonth(),
                                ),
                            }).map((_, index) => (
                                <View
                                    key={`empty-${index}`}
                                    style={styles.calendarDayCell}
                                />
                            ))}

                            {Array.from({
                                length: getDaysInMonth(
                                    calendarMonth.getFullYear(),
                                    calendarMonth.getMonth(),
                                ),
                            }).map((_, index) => {
                                const day = index + 1;

                                const currentDate = new Date(
                                    calendarMonth.getFullYear(),
                                    calendarMonth.getMonth(),
                                    day,
                                );

                                const isSelected =
                                    selectedDob &&
                                    selectedDob.getDate() === day &&
                                    selectedDob.getMonth() === calendarMonth.getMonth() &&
                                    selectedDob.getFullYear() === calendarMonth.getFullYear();

                                const isFuture = currentDate > new Date();

                                return (
                                    <TouchableOpacity
                                        key={day}
                                        disabled={isFuture}
                                        style={[
                                            styles.calendarDayCell,
                                            isSelected && styles.selectedCalendarDay,
                                        ]}
                                        onPress={() => selectCalendarDate(day)}
                                    >
                                        <Text
                                            style={[
                                                styles.calendarDayText,
                                                isSelected && styles.selectedCalendarDayText,
                                                isFuture && styles.disabledCalendarDayText,
                                            ]}
                                        >
                                            {day}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Selected Date */}
                        <Text style={styles.selectedDateText}>
                            {selectedDob
                                ? `Selected: ${formatDob(selectedDob)}`
                                : 'Please select your date of birth'}
                        </Text>

                        {/* Actions */}
                        <View style={styles.calendarActions}>
                            <TouchableOpacity
                                style={styles.cancelCalendarButton}
                                onPress={() => setCalendarVisible(false)}
                            >
                                <Text style={styles.cancelCalendarText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.confirmCalendarButton}
                                disabled={!selectedDob}
                                onPress={confirmDob}
                            >
                                <Text style={styles.confirmCalendarText}>Confirm</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* DROPDOWN MODAL */}
            <Modal
                visible={dropdownVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setDropdownVisible(false)}
            >
                <View style={styles.dropdownBackdrop}>
                    <TouchableOpacity
                        style={StyleSheet.absoluteFillObject}
                        activeOpacity={1}
                        onPress={() => setDropdownVisible(false)}
                    />

                    <View style={styles.dropdownSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {REGISTRATION_TRANSLATIONS[selectedLanguage]
                                    ?.dropdownTitles?.[activeDropdown]}
                            </Text>

                            <TouchableOpacity
                                onPress={() => setDropdownVisible(false)}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={styles.closeIcon}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        <TextInput
                            style={styles.dropdownSearch}
                            placeholder={t('search')}
                            placeholderTextColor="#A7B4B6"
                            value={dropdownSearch}
                            onChangeText={setDropdownSearch}
                        />

                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            {filteredOptions.map(item => (
                                <TouchableOpacity
                                    key={item}
                                    style={styles.dropdownItem}
                                    activeOpacity={0.7}
                                    onPress={() => handleDropdownSelect(item)}
                                >
                                    <Text style={styles.dropdownItemText}>
                                        {getTranslatedOption(activeDropdown, item)}
                                    </Text>
                                </TouchableOpacity>
                            ))}

                            {filteredOptions.length === 0 && (
                                <Text style={styles.noDropdownData}>
                                    {t('noOptions')}
                                </Text>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* OTP MODAL */}
            <Modal
                visible={otpModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setOtpModalVisible(false)}
            >
                <View style={styles.dropdownBackdrop}>
                    <TouchableOpacity
                        style={StyleSheet.absoluteFillObject}
                        activeOpacity={1}
                        onPress={() => setOtpModalVisible(false)}
                    />

                    <View style={styles.otpSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {t('otpTitle')}
                            </Text>

                            <TouchableOpacity
                                onPress={() => setOtpModalVisible(false)}
                                style={styles.modalCloseBtn}
                            >
                                <Image
                                    source={require('../../assets/close.png')}
                                    style={styles.closeIcon}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.otpSubtitle}>
                            {t('otpSubtitle')}
                        </Text>

                        <Text style={styles.otpMobile}>
                            +91 {mobile}
                        </Text>

                        <TextInput
                            style={styles.otpInput}
                            placeholder={t('enterOtp')}
                            placeholderTextColor="#A7B4B6"
                            keyboardType="number-pad"
                            maxLength={4}
                            value={otp}
                            onChangeText={value =>
                                setOtp(value.replace(/[^0-9]/g, ''))
                            }
                            textAlign="center"
                        />

                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={handleVerifyOtp}
                            disabled={otpLoading}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.primaryButtonText}>
                                {otpLoading ? 'Please wait...' : t('verifyOtp')}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.resendOtpButton}
                            onPress={handleSendOtp}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.resendOtpText}>
                                {t('resendOtp')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>


            <Modal
                visible={dpdpVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setDpdpVisible(false)}
            >
                <View style={styles.dpdpBackdrop}>
                    <View style={styles.dpdpSheet}>

                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>DPDP Consent</Text>

                            <TouchableOpacity
                                onPress={() => setDpdpVisible(false)}
                                style={styles.modalCloseBtn}
                            >
                                <Text style={{ fontSize: 20, color: '#6B7A7C' }}>×</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            style={{ maxHeight: 220, marginBottom: 14 }}
                            showsVerticalScrollIndicator
                        >
                            <Text style={styles.dpdpText}>
                                {consentContent}
                            </Text>
                        </ScrollView>

                        <TouchableOpacity
                            onPress={() => {
                                const newValue = !isAgreed;

                                setIsAgreed(newValue);
                                setShowSignaturePad(newValue);
                                setIsDpdpSigned(false);

                                if (!newValue) {
                                    signatureActionsRef.current?.clear();
                                }
                            }}
                            style={styles.agreementTextContainer}
                        >
                            <View style={styles.agreementRow}>
                                <View
                                    style={[
                                        styles.agreementTick,
                                        isAgreed && styles.agreementTickSelected,
                                    ]}
                                >
                                    {isAgreed && (
                                        <Text style={styles.agreementTickText}>✓</Text>
                                    )}
                                </View>

                                <Text style={styles.agreementText}>
                                    I hereby agree to the above terms and conditions.
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {showSignaturePad && (
                            <>
                                <Text style={styles.signatureLabel}>
                                    Your Signature
                                </Text>

                                <SignaturePad
                                    signatureRef={signatureRef}
                                    signatureActionsRef={signatureActionsRef}
                                    onSignedChange={setIsDpdpSigned}
                                    placeholder="Sign here with your finger"
                                />
                            </>
                        )}

                        <TouchableOpacity
                            style={[
                                styles.dpdpAgreeBtn,
                                !isDpdpSigned && styles.dpdpAgreeBtnDisabled,
                            ]}
                            disabled={!isDpdpSigned}
                            onPress={handleDpdpAgree}
                        >
                            <Text style={styles.dpdpAgreeText}>
                                Agree & Continue
                            </Text>
                        </TouchableOpacity>

                    </View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#047282',
    },

    scrollContent: {
        flexGrow: 1,
        paddingBottom: 0,
    },

    hero: {
        height: 210,
        backgroundColor: '#047282',
        justifyContent: 'flex-end',
    },

    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(4,114,130,1)',
    },

    heroContent: {
        paddingHorizontal: 28,
        paddingBottom: 40,
    },

    logoBadge: {
        width: 70,
        height: 70,
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
    },

    heroTitle: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 24,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: -0.5,
    },

    heroSubtitle: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 14,
        color: 'rgba(255,255,255,0.85)',
        marginTop: 6,
    },

    langBtn: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 58 : 44,
        right: 24,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.16)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.24)',
        zIndex: 10,
    },

    langBtnText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },

    formCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        marginTop: -28,
        paddingHorizontal: 28,
        paddingTop: 28,
        paddingBottom: 40,
    },

    label: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
        fontWeight: '600',
        color: '#0A2E33',
        marginBottom: 8,
        marginTop: 16,
    },

    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F7FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E4ECEE',
        paddingHorizontal: 14,
        height: 54,
    },

    inputIcon: {
        marginRight: 10,
        height: 18,
        width: 18,
        tintColor: '#8A9698',
    },

    input: {
        flex: 1,
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 15,
        color: '#0A2E33',
        paddingVertical: 0,
    },

    placeholderText: {
        color: '#A7B4B6',
    },

    countryCode: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 15,
        fontWeight: '600',
        color: '#0A2E33',
        marginRight: 10,
        paddingRight: 10,
        borderRightWidth: 1,
        borderRightColor: '#E4ECEE',
    },

    verifyMobileButton: {
        alignSelf: 'flex-end',
        marginTop: 9,
        paddingHorizontal: 15,
        paddingVertical: 9,
        borderRadius: 8,
        backgroundColor: '#EAF5F6',
        borderWidth: 1,
        borderColor: '#047282',
    },

    verifyMobileText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 12,
        color: '#047282',
    },

    verifiedButton: {
        backgroundColor: '#E8F6ED',
        borderColor: '#2E9B59',
    },

    genderRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },

    genderOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: '#E4ECEE',
        backgroundColor: '#F7FAFB',
        borderRadius: 12,
    },

    genderOptionSelected: {
        borderColor: '#047282',
        backgroundColor: '#EAF5F6',
    },

    genderRadio: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1.5,
        borderColor: '#9AA9AB',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },

    genderRadioSelected: {
        borderColor: '#047282',
    },

    genderRadioInner: {
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: '#047282',
    },

    genderText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 13,
        color: '#6B7A7C',
    },

    genderTextSelected: {
        color: '#047282',
        fontFamily: 'InstrumentSans-Bold',
    },

    addressInputRow: {
        height: 110,
        alignItems: 'flex-start',
        paddingVertical: 12,
    },

    addressInput: {
        height: '100%',
    },

    declarationRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 8,
        padding: 14,
        backgroundColor: '#F7FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E4ECEE',
    },

    checkbox: {
        width: 21,
        height: 21,
        borderRadius: 5,
        borderWidth: 1.5,
        borderColor: '#A7B4B6',
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },

    checkboxSelected: {
        backgroundColor: '#047282',
        borderColor: '#047282',
    },

    checkboxTick: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },

    declarationText: {
        flex: 1,
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 13,
        lineHeight: 20,
        color: '#526467',
    },

    primaryButton: {
        height: 54,
        borderRadius: 14,
        backgroundColor: '#FEA92F',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 28,
        shadowColor: '#FEA92F',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 6,
    },

    primaryButtonText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 0.2,
    },

    signinRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },

    signinText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 14,
        color: '#6B7A7C',
    },

    signinLink: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 14,
        fontWeight: '700',
        color: '#047282',
    },

    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(10,46,51,0.55)',
        justifyContent: 'flex-end',
    },

    languageSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 22,
        width: '100%',
    },

    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },

    modalTitle: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 19,
        fontWeight: '700',
        color: '#0A2E33',
        letterSpacing: -0.2,
        flex: 1,
        marginRight: 10,
    },

    modalCloseBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F2F9FA',
        justifyContent: 'center',
        alignItems: 'center',
    },

    closeIcon: {
        height: 20,
        width: 20,
        tintColor: '#6B7A7C',
    },

    languageItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F7FAFB',
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 14,
        marginBottom: 10,
        borderWidth: 1.5,
        borderColor: '#E4ECEE',
    },

    languageItemSelected: {
        backgroundColor: '#EAF5F6',
        borderColor: '#047282',
    },

    languageIconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#047282',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },

    languageIconText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
        fontWeight: '700',
        color: '#FFFFFF',
    },

    languageLabel: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 15,
        fontWeight: '700',
        color: '#0A2E33',
    },

    languageLabelSelected: {
        color: '#047282',
    },

    languageNative: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 12,
        color: '#6B7A7C',
        marginTop: 2,
    },

    languageCheck: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: '#047282',
        justifyContent: 'center',
        alignItems: 'center',
    },

    languageCheckText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },

    dropdownBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(10,46,51,0.55)',
        justifyContent: 'flex-end',
    },

    dropdownSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 22,
        paddingBottom: Platform.OS === 'ios' ? 34 : 22,
        maxHeight: '75%',
    },

    dropdownSearch: {
        height: 48,
        backgroundColor: '#F7FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E4ECEE',
        paddingHorizontal: 14,
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 14,
        color: '#0A2E33',
        marginBottom: 12,
    },

    dropdownItem: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#EDF1F2',
    },

    dropdownItemText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 15,
        color: '#0A2E33',
    },

    noDropdownData: {
        textAlign: 'center',
        paddingVertical: 25,
        color: '#6B7A7C',
        fontFamily: 'InstrumentSans-Regular',
    },

    otpSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    },

    otpSubtitle: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 14,
        lineHeight: 21,
        color: '#6B7A7C',
    },

    otpMobile: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 16,
        color: '#047282',
        marginTop: 12,
        marginBottom: 20,
    },

    otpInput: {
        height: 58,
        borderWidth: 1,
        borderColor: '#DCE9EC',
        borderRadius: 12,
        backgroundColor: '#F7FAFB',
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 24,
        letterSpacing: 12,
        color: '#0A2E33',
    },

    resendOtpButton: {
        alignItems: 'center',
        marginTop: 18,
        padding: 10,
    },

    resendOtpText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 14,
        color: '#047282',
    },
    locationSearchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F7FAFB',
        borderWidth: 1,
        borderColor: '#E4ECEE',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
        marginBottom: 14,
    },

    locationSearchIcon: {
        width: 18,
        height: 18,
        tintColor: '#8A9698',
        marginRight: 10,
    },

    locationSearchInput: {
        flex: 1,
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 14,
        color: '#0A2E33',
        paddingVertical: 0,
    },

    locationSearchClear: {
        fontSize: 16,
        color: '#6B7A7C',
        padding: 5,
    },

    noLocationText: {
        textAlign: 'center',
        color: '#8A9698',
        fontSize: 14,
        paddingVertical: 20,
    },
    calendarBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(10,46,51,0.60)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },

    calendarContainer: {
        width: '100%',
        maxWidth: 380,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 20,
    },

    calendarHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },

    calendarTitle: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 18,
        color: '#0A2E33',
    },

    calendarClose: {
        fontSize: 20,
        color: '#6B7A7C',
    },

    monthHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 18,
    },

    monthTitle: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 16,
        color: '#047282',
    },

    monthArrow: {
        fontSize: 30,
        color: '#047282',
        paddingHorizontal: 12,
    },

    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },

    calendarDayCell: {
        width: '14.2857%',
        height: 42,
        justifyContent: 'center',
        alignItems: 'center',
    },

    weekDayText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 12,
        color: '#8A9698',
    },

    calendarDayText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 14,
        color: '#0A2E33',
    },

    selectedCalendarDay: {
        backgroundColor: '#047282',
        borderRadius: 21,
    },

    selectedCalendarDayText: {
        color: '#FFFFFF',
        fontFamily: 'InstrumentSans-Bold',
    },

    disabledCalendarDayText: {
        color: '#D5DCDD',
    },

    selectedDateText: {
        textAlign: 'center',
        marginTop: 18,
        color: '#047282',
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
    },

    calendarActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 20,
        gap: 10,
    },

    cancelCalendarButton: {
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: '#F2F9FA',
    },

    cancelCalendarText: {
        color: '#047282',
        fontFamily: 'InstrumentSans-Bold',
    },

    confirmCalendarButton: {
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: '#047282',
    },

    confirmCalendarText: {
        color: '#FFFFFF',
        fontFamily: 'InstrumentSans-Bold',
    },

    dpdpBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(10,46,51,0.55)',
        justifyContent: 'flex-end',
    },

    dpdpSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 22,
        maxHeight: '92%',
    },

    dpdpText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 13,
        lineHeight: 21,
        color: '#3A4B4E',
    },

    signatureLabel: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
        color: '#0A2E33',
        marginBottom: 8,
    },

    agreementTextContainer: {
        marginTop: 12,
        marginBottom: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        backgroundColor: '#EAF5F6',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#B8DDE1',
    },

    agreementRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    agreementTick: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: '#9AAEB0',
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },

    agreementTickSelected: {
        backgroundColor: '#22A06B',
        borderColor: '#22A06B',
    },

    agreementTickText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold',
    },

    agreementText: {
        flex: 1,
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
        color: '#047282',
    },

    dpdpAgreeBtn: {
        height: 54,
        borderRadius: 14,
        backgroundColor: '#FEA92F',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },

    dpdpAgreeBtnDisabled: {
        backgroundColor: '#F5D9A8',
    },

    dpdpAgreeText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 16,
        color: '#FFFFFF',
    },
});

export default Registration;
