import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    StatusBar,
    Platform,
    Image,
    Modal,
    Linking,
    ActivityIndicator,
    PermissionsAndroid,
    Alert,
} from 'react-native';
import {
    launchCamera,
    launchImageLibrary,
} from 'react-native-image-picker';

/* ============================================================
   TRANSLATIONS
   ============================================================ */
const ESHOP_TRANSLATIONS = {
    English: {
        title: 'e-Shram Card',
        subtitle: 'Your digital e-Shram card',
        noCard: 'No e-Shram card found',
        emptyMessage: 'Your e-Shram card will appear here',
        viewCard: 'View Card',
        employeeId: 'Employee ID',
        documentType: 'Document Type',
        cardFile: 'Card File',
        ok: 'OK',
        openError: 'Unable to open the card. Please try again.',
        tapToView: 'Tap to view your card',
    },
    Hindi: {
        title: 'e-Shram Card',
        subtitle: 'आपका डिजिटल e-Shram कार्ड',
        noCard: 'कोई e-Shram कार्ड नहीं मिला',
        emptyMessage: 'आपका e-Shram कार्ड यहाँ दिखाई देगा',
        viewCard: 'कार्ड देखें',
        employeeId: 'कर्मचारी आईडी',
        documentType: 'दस्तावेज़ प्रकार',
        cardFile: 'कार्ड फ़ाइल',
        ok: 'ठीक है',
        openError: 'कार्ड खोलने में असमर्थ। कृपया पुनः प्रयास करें।',
        tapToView: 'अपना कार्ड देखने के लिए टैप करें',
    },
    Bengali: {
        title: 'e-Shram Card',
        subtitle: 'আপনার ডিজিটাল e-Shram কার্ড',
        noCard: 'কোনো e-Shram কার্ড পাওয়া যায়নি',
        emptyMessage: 'আপনার e-Shram কার্ড এখানে দেখা যাবে',
        viewCard: 'কার্ড দেখুন',
        employeeId: 'কর্মী আইডি',
        documentType: 'নথির ধরন',
        cardFile: 'কার্ড ফাইল',
        ok: 'ঠিক আছে',
        openError: 'কার্ড খুলতে অক্ষম। অনুগ্রহ করে আবার চেষ্টা করুন।',
        tapToView: 'আপনার কার্ড দেখতে ট্যাপ করুন',
    },
};

/* ============================================================
   STATIC E-SHOP CARD DATA
   ============================================================ */


/* ============================================================
   SCREEN
   ============================================================ */
const EShopCardScreen = ({ navigation }) => {
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');

    const [cardsData, setCardsData] = useState([]);
    const [cardsLoading, setCardsLoading] = useState(true);

    const [selectedDocument, setSelectedDocument] = useState(null);
    const [uploadingDocument, setUploadingDocument] = useState(false);

    /* Map static data with stable ids */


    const t = (key) =>
        ESHOP_TRANSLATIONS[selectedLanguage]?.[key] ??
        ESHOP_TRANSLATIONS.English[key] ??
        key;

    /* ---------------- Load saved language ---------------- */
    useEffect(() => {
        const loadLanguage = async () => {
            try {
                const savedLanguage = await AsyncStorage.getItem(
                    'selectedLanguage'
                );
                if (
                    savedLanguage &&
                    ESHOP_TRANSLATIONS[savedLanguage]
                ) {
                    setSelectedLanguage(savedLanguage);
                }
            } catch (error) {
                console.log('Error loading language:', error);
            }
        };
        loadLanguage();
    }, []);

    useEffect(() => {
        fetchEshopCards();
    }, []);



    const fetchEshopCards = async () => {
        setCardsLoading(true);

        try {
            const token = await AsyncStorage.getItem('accessToken');
            const payrollCode = await AsyncStorage.getItem('workerPayrollCode');

            if (!token || !payrollCode) {
                setCardsData([]);
                return;
            }

            const response = await fetch(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/WorkerEshopCard',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        Worker_PayrollCode: payrollCode,
                    }),
                }
            );

            const result = await response.json();

            if (result?.Status === true && Array.isArray(result?.Data)) {
                const mappedData = result.Data.map((item, index) => ({
                    ...item,
                    id: String(index + 1),
                }));

                setCardsData(mappedData);
            } else {
                setCardsData([]);
            }
        } catch (error) {
            console.log('E-Shop Card API Error:', error);
            setCardsData([]);
        } finally {
            setCardsLoading(false);
        }
    };

    /* ---------------- Open PDF / card file ---------------- */
    const openCardFile = async (url) => {
        if (!url) {
            setAlertMessage(t('openError'));
            setAlertVisible(true);
            return;
        }

        try {
            const supported = await Linking.canOpenURL(url);


            await Linking.openURL(url);

        } catch (error) {
            console.log('Error opening card file:', error);
            setAlertMessage(t('openError'));
            setAlertVisible(true);
        }
    };

    /* ---------------- File extension helper ---------------- */
    const getFileExtension = (url) => {
        if (!url) return '';
        const cleanUrl = url.split('?')[0];
        const parts = cleanUrl.split('.');
        return parts.length > 1 ? parts.pop().toUpperCase() : 'FILE';
    };

    const requestCameraPermission = async () => {
        try {
            if (Platform.OS === 'ios') {
                return true;
            }

            if (Platform.OS === 'android') {
                const permission = PermissionsAndroid.PERMISSIONS.CAMERA;

                const hasPermission = await PermissionsAndroid.check(permission);

                if (hasPermission) {
                    return true;
                }

                const result = await PermissionsAndroid.request(permission, {
                    title: 'Camera Permission',
                    message:
                        'We need camera permission to capture your e-Shram Card document.',
                    buttonPositive: 'Allow',
                    buttonNegative: 'Deny',
                    buttonNeutral: 'Ask Me Later',
                });

                if (result === PermissionsAndroid.RESULTS.GRANTED) {
                    return true;
                }

                if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
                    Alert.alert(
                        'Camera Permission Required',
                        'Camera permission is permanently denied. Please enable it from Settings to capture your document.',
                        [
                            {
                                text: 'Cancel',
                                style: 'cancel',
                            },
                            {
                                text: 'Open Settings',
                                onPress: () => Linking.openSettings(),
                            },
                        ],
                    );
                    return false;
                }

                return false;
            }

            return true;
        } catch (error) {
            console.log('Camera permission error:', error);
            return false;
        }
    };

    const requestGalleryPermission = async () => {
        try {
            // iOS: The native photo picker handles access.
            // Android: System photo picker handles access.
            return true;
        } catch (error) {
            console.log('Gallery permission error:', error);
            return false;
        }
    };


    // Capture document using camera
    const handleCapturePhoto = async () => {
        const permissionGranted = await requestCameraPermission();

        if (!permissionGranted) {
            Alert.alert(
                'Permission Required',
                'Camera permission is required to capture the document.',
            );
            return;
        }

        try {
            const result = await launchCamera({
                mediaType: 'photo',
                cameraType: 'back',
                quality: 0.8,
                saveToPhotos: false,
                includeBase64: true,
            });

            if (result.didCancel) return;

            if (result.errorCode) {
                Alert.alert(
                    'Camera Error',
                    result.errorMessage || 'Unable to open camera.',
                );
                return;
            }

            if (result.assets?.length > 0) {
                const image = result.assets[0];

                if (!image.base64) {
                    Alert.alert('Error', 'Unable to convert image to Base64.');
                    return;
                }

                setSelectedDocument(image);
            }
        } catch (error) {
            console.log('Capture Photo Error:', error);
            Alert.alert('Error', 'Unable to capture document.');
        }
    };

    // Select document image from gallery
    const handleChooseGallery = async () => {
        try {
            const result = await launchImageLibrary({
                mediaType: 'photo',
                selectionLimit: 1,
                quality: 0.8,
                includeBase64: true,
            });

            if (result.didCancel) return;

            if (result.errorCode) {
                Alert.alert(
                    'Gallery Error',
                    result.errorMessage || 'Unable to open gallery.',
                );
                return;
            }

            if (result.assets?.length > 0) {
                const image = result.assets[0];

                if (!image.base64) {
                    Alert.alert('Error', 'Unable to convert image to Base64.');
                    return;
                }

                setSelectedDocument(image);
            }
        } catch (error) {
            console.log('Gallery Error:', error);
            Alert.alert('Error', 'Unable to select document.');
        }
    };

    const handleUploadDocument = async () => {
        if (!selectedDocument?.base64) {
            Alert.alert(
                'Document Required',
                'Please capture or select a document first.',
            );
            return;
        }

        setUploadingDocument(true);

        try {
            const token = await AsyncStorage.getItem('accessToken');
            const payrollCode = await AsyncStorage.getItem('workerPayrollCode');

            if (!token || !payrollCode) {
                Alert.alert('Error', 'User information not found. Please login again.');
                return;
            }

            const payload = {
                Worker_PayrollCode: payrollCode,
                FileName: selectedDocument.base64,
                ReferenceNo: 'ESC00123',
            };

            console.log('E-Shop Card Upload Payload:', {
                Worker_PayrollCode: payrollCode,
                FileName: 'Base64 image data',
                ReferenceNo: 'ESC00123',
            });

            const response = await fetch(
                'https://rms.geniushrtech.com/RMSAPI/api/Gig/WorkerEshopCardUpload',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                },
            );

            const result = await response.json();

            console.log('E-Shop Card Upload Response:', result);

            if (response.ok && result?.Status === true) {
                Alert.alert(
                    'Success',
                    result?.Message || 'Document uploaded successfully.',
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                setSelectedDocument(null);
                                fetchEshopCards();
                            },
                        },
                    ],
                );
            } else {
                Alert.alert(
                    'Upload Failed',
                    result?.Message || 'Unable to upload document. Please try again.',
                );
            }
        } catch (error) {
            console.log('E-Shop Card Upload Error:', error);

            Alert.alert(
                'Upload Failed',
                'Something went wrong while uploading your document.',
            );
        } finally {
            setUploadingDocument(false);
        }
    };

    /* ---------------- Card renderer ---------------- */
    const renderItem = ({ item }) => {
        const fileExt = getFileExtension(item.CardFilePath);

        return (
            <View style={styles.card}>
                {/* Header: Document Type + File Extension */}
                <View style={styles.cardHeaderRow}>
                    <View style={styles.docChip}>
                        <Image
                            source={require('../../assets/file.png')}
                            style={{
                                width: 12,
                                height: 12,
                                tintColor: '#7B5CFF',
                                marginRight: 5,
                            }}
                            resizeMode="contain"
                        />
                        <Text style={styles.docChipText}>
                            {item.DocumentType || 'e-Shram Card'}
                        </Text>
                    </View>

                    <View style={styles.fileChip}>
                        <Text style={styles.fileChipText}>{fileExt}</Text>
                    </View>
                </View>

                <View style={styles.cardDivider} />

                {/* Employee ID */}


                {/* Document Type */}
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('documentType')}</Text>
                    <Text style={styles.detailValue}>
                        {item.DocumentType || '—'}
                    </Text>
                </View>

                {/* Card File URL */}


                {/* View Card Button */}
                <TouchableOpacity
                    style={styles.viewCardBtn}
                    onPress={() => openCardFile(item.CardFilePath)}
                    activeOpacity={0.85}
                >
                    <Image
                        source={require('../../assets/eye.png')}
                        style={{
                            height: 16,
                            width: 16,
                            tintColor: '#FFFFFF',
                            marginRight: 6,
                        }}
                        resizeMode="contain"
                    />
                    <Text style={styles.viewCardBtnText}>
                        {t('viewCard')}
                    </Text>
                </TouchableOpacity>

                {/* Footer dot */}
                <View style={styles.timeRow}>
                    <View style={styles.timeDot} />
                    <Text style={styles.timeText}>{t('tapToView')}</Text>
                </View>
            </View>
        );
    };

    /* ============================================================
       RENDER
       ============================================================ */
    return (
        <View style={styles.container}>
            <StatusBar
                barStyle="light-content"
                translucent
                backgroundColor="transparent"
            />

            {/* ================= HEADER ================= */}
            <View style={styles.header}>
                <View style={styles.headerCircle1} />
                <View style={styles.headerCircle2} />

                <View style={styles.headerTopRow}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation && navigation.goBack()}
                        activeOpacity={0.8}
                    >
                        <Image
                            source={require('../../assets/arrow-back.png')}
                            style={{
                                height: 20,
                                width: 20,
                                tintColor: '#FFFFFF',
                            }}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                    <Text style={styles.headerTitle}>{t('title')}</Text>

                    <View style={styles.headerRightSpacer} />
                </View>

                {/* Summary card */}
                {cardsData.length > 0 && (
                    <View style={styles.summaryCard}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.summaryLabel}>
                                {t('title')}
                            </Text>
                            <Text style={styles.summaryValue}>
                                {cardsData.length}
                            </Text>
                            <Text style={styles.summarySub}>
                                {t('subtitle')}
                            </Text>
                        </View>

                        <View style={styles.summaryIconWrap}>
                            <Image
                                source={require('../../assets/file.png')}
                                style={{
                                    height: 32,
                                    width: 32,
                                    tintColor: '#FEA92F',
                                }}
                                resizeMode="contain"
                            />
                        </View>
                    </View>
                )}
            </View>

            {/* ================= CONTENT ================= */}
            <FlatList
                data={cardsData}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    cardsLoading ? (
                        <View style={styles.emptyWrap}>
                            <ActivityIndicator size="large" color="#047282" />
                            <Text style={styles.emptySubtitle}>
                                Loading e-Shram Card...
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.emptyWrap}>
                            <Image
                                source={require('../../assets/file.png')}
                                style={{
                                    height: 52,
                                    width: 52,
                                    tintColor: '#D4E9EC',
                                }}
                                resizeMode="contain"
                            />

                            <Text style={styles.emptyTitle}>
                                {t('noCard')}
                            </Text>

                            <Text style={styles.emptySubtitle}>
                                {t('emptyMessage')}
                            </Text>

                            {/* Selected image preview */}
                            {selectedDocument && (
                                <View style={styles.selectedDocumentContainer}>
                                    <Image
                                        source={{ uri: selectedDocument.uri }}
                                        style={styles.selectedDocumentPreview}
                                        resizeMode="contain"
                                    />

                                    <Text style={styles.selectedDocumentName}>
                                        {selectedDocument.fileName || 'Selected Image'}
                                    </Text>
                                </View>
                            )}

                            {/* Camera & Gallery buttons */}
                            <View style={styles.uploadOptionsRow}>
                                <TouchableOpacity
                                    style={styles.uploadOptionButton}
                                    onPress={handleCapturePhoto}
                                    activeOpacity={0.85}
                                >
                                    <Image
                                        source={require('../../assets/camera.png')}
                                        style={styles.uploadOptionIcon}
                                        resizeMode="contain"
                                    />

                                    <Text style={styles.uploadOptionText}>
                                        Take Photo
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.uploadOptionButton}
                                    onPress={handleChooseGallery}
                                    activeOpacity={0.85}
                                >
                                    <Image
                                        source={require('../../assets/gallery.png')}
                                        style={styles.uploadOptionIcon}
                                        resizeMode="contain"
                                    />

                                    <Text style={styles.uploadOptionText}>
                                        Gallery
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* Upload button - shown after image selection */}
                            {selectedDocument && (
                                <TouchableOpacity
                                    style={styles.uploadDocumentButton}
                                    onPress={handleUploadDocument}
                                    disabled={uploadingDocument}
                                    activeOpacity={0.85}
                                >
                                    {uploadingDocument ? (
                                        <ActivityIndicator color="#FFFFFF" size="small" />
                                    ) : (
                                        <Text style={styles.uploadDocumentButtonText}>
                                            Upload Document
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
                    )
                }
            />

            {/* ================= ALERT MODAL ================= */}
            <Modal
                visible={alertVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setAlertVisible(false)}
            >
                <View style={styles.alertBackdrop}>
                    <View style={styles.alertBox}>
                        <Text style={styles.alertText}>{alertMessage}</Text>
                        <TouchableOpacity
                            style={styles.alertBtn}
                            onPress={() => setAlertVisible(false)}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.alertBtnText}>
                                {t('ok')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

/* ============================================================
   STYLES
   ============================================================ */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F9FA' },

    /* ---------- Header ---------- */
    header: {
        backgroundColor: '#047282',
        paddingTop: Platform.OS === 'ios' ? 58 : 42,
        paddingHorizontal: 20,
        paddingBottom: 24,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        overflow: 'hidden',
    },
    headerCircle1: {
        position: 'absolute',
        top: -60,
        right: -60,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(254,169,47,0.18)',
    },
    headerCircle2: {
        position: 'absolute',
        bottom: -80,
        left: -50,
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: 'rgba(123,92,255,0.16)',
    },
    headerTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    backBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(255,255,255,0.16)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.24)',
    },
    headerTitle: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 17,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: -0.2,
    },
    headerRightSpacer: { width: 38, height: 38 },

    /* ---------- Summary ---------- */
    summaryCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.14)',
        borderRadius: 18,
        paddingVertical: 18,
        paddingHorizontal: 18,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    summaryLabel: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 12,
        color: 'rgba(255,255,255,0.78)',
        letterSpacing: 0.3,
        textTransform: 'uppercase',
    },
    summaryValue: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 30,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: -0.6,
        marginTop: 4,
    },
    summarySub: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 11,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 3,
    },
    summaryIconWrap: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: 'rgba(254,169,47,0.18)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(254,169,47,0.3)',
    },

    /* ---------- List ---------- */
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 22,
        paddingBottom: 30,
    },

    /* ---------- Card ---------- */
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 14,
        marginBottom: 12,
        shadowColor: '#047282',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.07,
        shadowRadius: 12,
        elevation: 4,
    },
    cardHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    docChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0EDFF',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    docChipText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 11,
        fontWeight: '700',
        color: '#7B5CFF',
        letterSpacing: 0.3,
    },
    fileChip: {
        backgroundColor: '#EAF5F6',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    fileChipText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 11,
        fontWeight: '700',
        color: '#047282',
        letterSpacing: 0.4,
    },
    cardDivider: {
        height: 1,
        backgroundColor: '#F2F5F6',
        marginBottom: 10,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
    },
    detailLabel: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 12,
        color: '#6B7A7C',
        flex: 1,
    },
    detailValue: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
        fontWeight: '600',
        color: '#0A2E33',
        textAlign: 'right',
        flexShrink: 1,
        marginLeft: 12,
    },

    /* ---------- File link row ---------- */
    utrDetailsContainer: {
        paddingVertical: 8,
        marginTop: 4,
        borderTopWidth: 1,
        borderTopColor: '#F2F5F6',
    },
    fileLinkValue: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 12,
        color: '#2C7BE5',
        lineHeight: 19,
        marginTop: 6,
        textAlign: 'left',
    },

    /* ---------- View button ---------- */
    viewCardBtn: {
        flexDirection: 'row',
        height: 44,
        borderRadius: 12,
        backgroundColor: '#047282',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 12,
        shadowColor: '#047282',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    viewCardBtnText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },

    /* ---------- Footer chip ---------- */
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#F2F5F6',
    },
    timeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#22C55E',
        marginRight: 6,
    },
    timeText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 11,
        color: '#8A9698',
    },

    /* ---------- Empty ---------- */
    emptyWrap: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyTitle: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 16,
        fontWeight: '700',
        color: '#0A2E33',
        marginTop: 14,
    },
    emptySubtitle: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 13,
        color: '#8A9698',
        marginTop: 6,
        textAlign: 'center',
    },

    /* ---------- Alert ---------- */
    alertBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(10,46,51,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 30,
    },
    alertBox: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 22,
        width: '100%',
        maxWidth: 340,
    },
    alertText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 14,
        color: '#0A2E33',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 18,
    },
    alertBtn: {
        height: 44,
        borderRadius: 12,
        backgroundColor: '#047282',
        justifyContent: 'center',
        alignItems: 'center',
    },
    alertBtnText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    uploadOptionsRow: {
        flexDirection: 'row',
        width: '100%',
        marginTop: 24,
        gap: 12,
    },

    uploadOptionButton: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DCE9EC',
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },

    uploadOptionIcon: {
        width: 26,
        height: 26,
        tintColor: '#047282',
        marginBottom: 8,
    },

    uploadOptionText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 13,
        color: '#047282',
    },

    selectedDocumentContainer: {
        width: '100%',
        marginTop: 20,
        padding: 12,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#DCE9EC',
        alignItems: 'center',
    },

    selectedDocumentPreview: {
        width: '100%',
        height: 220,
        borderRadius: 12,
        backgroundColor: '#F2F9FA',
    },

    selectedDocumentName: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 12,
        color: '#0A2E33',
        marginTop: 10,
    },

    uploadDocumentButton: {
        width: '100%',
        backgroundColor: '#047282',
        borderRadius: 12,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 14,
    },

    uploadDocumentButtonText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: 14,
        color: '#FFFFFF',
    },
});

export default EShopCardScreen;