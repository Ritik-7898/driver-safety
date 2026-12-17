// DriverSafe OS v2.4 - Core i18n, Audio & Formatter Utilities

// --- CENTRALIZED BILINGUAL TRANSLATION REGISTRY (ENGLISH & HINDI) ---
const TRANSLATIONS = {
  hi: {
    // Brand & Navigation
    'DriverSafe OS': 'DriverSafe OS',
    'Smart Driver Safety & Vehicle Monitoring': 'स्मार्ट ड्राइवर सुरक्षा एवं वाहन निगरानी',
    'Real-Time Safety Monitoring & Emergency Alert Platform': 'रीयल-टाइम सुरक्षा निगरानी और आपातकालीन अलर्ट प्लेटफ़ॉर्म',
    'Automotive Safety Monitoring Platform': 'ऑटोमोटिव सुरक्षा निगरानी प्लेटफ़ॉर्म',
    'Vehicle Safety System': 'वाहन सुरक्षा प्रणाली',
    'Monitoring': 'निगरानी',
    'Analytics': 'विश्लेषण',
    'System': 'सिस्टम',
    'Live Overview': 'लाइव ओवरव्यू',
    'Overview': 'ओवरव्यू',
    'Live Sensors': 'लाइव सेंसर',
    'Vehicle Location': 'वाहन स्थान',
    'Ultrasonic Radar': 'अल्ट्रासोनिक रडार',
    'Vehicle Safety Status': 'वाहन सुरक्षा स्थिति',
    'Sensor Analytics': 'सेंसर विश्लेषण',
    'Safety Event History': 'सुरक्षा घटना इतिहास',
    'Operator Management': 'ऑपरेटर प्रबंधन',
    'Hardware & Connections': 'हार्डवेयर और कनेक्शन',
    'Settings': 'सेटिंग्स',
    'Safety Thresholds': 'सुरक्षा सीमाएँ',
    'Safety Thresholds & Calibration': 'सुरक्षा सीमाएँ और कैलिब्रेशन',
    'My Profile': 'मेरी प्रोफ़ाइल',
    'Account Settings': 'खाता सेटिंग्स',
    'Change Password': 'पासवर्ड बदलें',
    'Logout': 'लॉग आउट',
    'Return to Live Overview': 'लाइव ओवरव्यू पर लौटें',
    'Expand navigation': 'नेविगेशन खोलें',
    'Collapse navigation': 'नेविगेशन समेटें',
    'Open Navigation': 'नेविगेशन खोलें',

    // Roles & Admin Sidebar Profile Panel
    'Admin': 'एडमिन',
    'Administrator': 'प्रशासक',
    'Operator': 'ऑपरेटर',
    'Admin Profile': 'एडमिन प्रोफ़ाइल',
    'Account & Profile Menu': 'खाता और प्रोफ़ाइल मेनू',
    'Language': 'भाषा',
    'Appearance': 'दिखावट / थीम',
    'Default Theme': 'डिफ़ॉल्ट थीम',
    'Dark Mode': 'डार्क मोड',
    'Language & Appearance': 'भाषा और थीम',
    'Choose your preferred dashboard language and theme.': 'अपनी पसंदीदा डैशबोर्ड भाषा और थीम चुनें।',
    'English (EN)': 'English (EN)',
    'Hindi (हिंदी)': 'हिंदी (HI)',
    'Preferences updated.': 'प्राथमिकताएँ अपडेट हो गईं।',
    'Saving preferences...': 'प्राथमिकताएँ सहेजी जा रही हैं...',

    // Header & Global Hardware Status Strip
    'Select USB Port': 'USB पोर्ट चुनें',
    'Refresh Ports': 'पोर्ट रीफ्रेश करें',
    'Baud Rate': 'बॉड दर',
    'Connect Hardware': 'हार्डवेयर जोड़ें',
    'Connect': 'जोड़ें',
    'Connecting...': 'जुड़ रहा है...',
    'Disconnect': 'डिस्कनेक्ट',
    'Reconnect': 'पुनः जोड़ें',
    'Connecting Hardware...': 'हार्डवेयर जुड़ रहा है...',
    'Vehicle Disconnected': 'वाहन डिस्कनेक्ट है',
    'Vehicle Connected': 'वाहन जुड़ा हुआ है',
    'Vehicle Connected ({{port}})': 'वाहन जुड़ा हुआ है ({{port}})',
    'Connect Arduino UNO via USB, select the COM port above, and click Connect Hardware.': 'USB से Arduino UNO जोड़ें, ऊपर COM पोर्ट चुनें और हार्डवेयर जोड़ें पर क्लिक करें।',
    'Waiting for Data — Sensor telemetry stalled': 'डेटा की प्रतीक्षा — सेंसर टेलीमेट्री रुकी हुई है',
    'Waiting for Data — Controller linked, awaiting sensor packets': 'डेटा की प्रतीक्षा — कंट्रोलर जुड़ा है, सेंसर डेटा की प्रतीक्षा है',
    'Critical Alert — {{label}}': 'गंभीर अलर्ट — {{label}}',
    'Attention Required — {{label}}': 'ध्यान आवश्यक — {{label}}',
    'Monitoring Active': 'निगरानी सक्रिय',
    'Monitoring Inactive': 'निगरानी निष्क्रिय',
    'Last Update: {{time}}': 'अंतिम अपडेट: {{time}}',
    'Safety Notifications': 'सुरक्षा सूचनाएँ',
    '{{count}} Unread': '{{count}} अपठित',
    'Mark Read': 'पठित करें',
    'Clear': 'साफ़ करें',
    'Alert Chimes': 'अलर्ट ध्वनि',
    'Desktop Alerts: Enabled': 'डेस्कटॉप अलर्ट: चालू',
    'Desktop Alerts: Blocked': 'डेस्कटॉप अलर्ट: अवरुद्ध',
    'Desktop Alerts: Enable': 'डेस्कटॉप अलर्ट: चालू करें',
    'ALL': 'सभी',
    'CRITICAL': 'गंभीर',
    'WARNING': 'चेतावनी',
    'RECOVERY': 'सामान्य',
    'No Notifications': 'कोई सूचना नहीं',
    'Safety events and alerts will appear here.': 'सुरक्षा घटनाएँ और अलर्ट यहाँ दिखाई देंगे।',
    'View Safety Event History': 'सुरक्षा घटना इतिहास देखें',
    'Dismiss': 'बंद करें',

    // Common Status Labels & Badges
    'Active': 'सक्रिय',
    'Inactive': 'निष्क्रिय',
    'Optional': 'वैकल्पिक',
    'Not Connected': 'कनेक्ट नहीं है',
    'Standby': 'स्टैंडबाय',
    'Safe': 'सुरक्षित',
    'Running': 'चालू',
    'Stopped': 'रुका हुआ',
    'Reduced': 'धीमा',
    'Warning': 'चेतावनी',
    'Critical Alert': 'गंभीर अलर्ट',
    'Danger': 'खतरा',
    'Alert': 'अलर्ट',
    'Off': 'बंद',
    'No Data': 'कोई डेटा नहीं',
    'Ready': 'तैयार',
    'Offline': 'ऑफ़लाइन',
    'Not Configured': 'कॉन्फ़िगर नहीं है',
    'Setup Needed': 'सेटअप आवश्यक',
    'Connected': 'कनेक्टेड',
    'Disconnected': 'डिस्कनेक्टेड',
    'Not Verified': 'सत्यापित नहीं',
    'Pending': 'लंबित',
    'Sent': 'भेजा गया',
    'Failed': 'विफल',
    'Sending': 'भेजा जा रहा है',
    'Backup Used': 'बैकअप उपयोग हुआ',
    'Cellular Modem': 'सेल्युलर मॉडेम',
    'Cloud SMS': 'क्लाउड SMS',
    'None': 'कोई नहीं',
    'Loading DriverSafe OS...': 'DriverSafe OS लोड हो रहा है...',

    // Formatters (Safety Conditions, Reasons, Sensors, Friendly Errors)
    'Drowsiness Alert': 'नींद / झपकी अलर्ट',
    'Obstacle Detected': 'अवरोध मिला',
    'Impact Detected': 'टकराव का झटका मिला',
    'Alcohol Warning': 'शराब चेतावनी',
    'Air Quality Warning': 'वायु गुणवत्ता चेतावनी',
    'Attention Required': 'ध्यान आवश्यक',
    'Waiting for vehicle connection': 'वाहन कनेक्शन की प्रतीक्षा है',
    'Safety stop: Driver drowsiness detected': 'सुरक्षा रोक: ड्राइवर को झपकी/नींद का पता चला',
    'Safety stop: Front obstacle detected': 'सुरक्षा रोक: सामने अवरोध मिला',
    'Safety stop: Close object ahead': 'सुरक्षा रोक: सामने वस्तु बहुत पास है',
    'Safety stop: Vehicle impact detected': 'सुरक्षा रोक: वाहन में झटका/टकराव मिला',
    'Alert active: Alcohol detected': 'अलर्ट सक्रिय: शराब का पता चला',
    'Alert active: Cabin air quality warning': 'अलर्ट सक्रिय: केबिन वायु गुणवत्ता चेतावनी',
    'Normal blink detected': 'सामान्य पलक झपकना',
    'All clear — safe driving conditions': 'सब ठीक — सुरक्षित ड्राइविंग स्थिति',
    'Driver Eye Monitoring': 'ड्राइवर आँख निगरानी',
    'Object Detection': 'अवरोध पहचान',
    'Alcohol Detection': 'शराब पहचान',
    'Air Quality Monitoring': 'वायु गुणवत्ता निगरानी',
    'Vibration Detection': 'कंपन पहचान',
    'Obstacle Distance': 'अवरोध दूरी',
    'Drive Motor': 'ड्राइव मोटर',
    'Cabin Alert Buzzer': 'केबिन अलर्ट बज़र',
    'Emergency Cellular Alert': 'आपातकालीन सेल्युलर अलर्ट',
    'Safety System': 'सुरक्षा प्रणाली',
    'Vehicle controller disconnected. Check the USB connection.': 'वाहन कंट्रोलर डिस्कनेक्ट है। USB कनेक्शन जांचें।',
    'Controller USB port is currently in use. Close any other serial app and click Reconnect.': 'कंट्रोलर USB पोर्ट उपयोग में है। अन्य सीरियल ऐप बंद करें और पुनः जोड़ें पर क्लिक करें।',
    'Desktop monitoring service unavailable. Please restart DriverSafe service.': 'डेस्कटॉप निगरानी सेवा उपलब्ध नहीं है। कृपया DriverSafe सेवा पुनः प्रारंभ करें।',
    'Unable to connect to vehicle controller. Check USB connection and try again.': 'वाहन कंट्रोलर से जुड़ने में असमर्थ। USB कनेक्शन जांचें और पुनः प्रयास करें।',

    // SubView Banner Metadata
    'Real-time vehicle tracking, road context, and live map view': 'रीयल-टाइम वाहन ट्रैकिंग, सड़क संदर्भ और लाइव मानचित्र दृश्य',
    'Forward obstacle distance measurement and safety buffer alerts': 'सामने की दूरी माप और सुरक्षा बफ़र अलर्ट',
    'Real-time cabin and driver safety sensor monitoring': 'केबिन और ड्राइवर सुरक्षा सेंसर की लाइव निगरानी',
    'Automatic braking priorities and hazard protection rules': 'स्वचालित ब्रेकिंग प्राथमिकताएँ और खतरे से सुरक्षा नियम',
    'Historical trends, trip summary, and safety score': 'ऐतिहासिक रुझान, यात्रा सारांश और सुरक्षा स्कोर',
    'Recorded safety alerts and vehicle protection events': 'दर्ज सुरक्षा अलर्ट और वाहन सुरक्षा घटनाएँ',
    'Controller status, diagnostics, and wiring reference': 'कंट्रोलर स्थिति, डायग्नोस्टिक्स और वायरिंग संदर्भ',
    'Adjust alert limits and sensor sensitivity': 'अलर्ट सीमाएँ और सेंसर संवेदनशीलता समायोजित करें',
    'Manage operator accounts, vehicle assignments, and sessions': 'ऑपरेटर खाते, वाहन आवंटन और सत्र प्रबंधित करें',
    'View profile details, picture, and password security': 'प्रोफ़ाइल विवरण, फ़ोटो और पासवर्ड सुरक्षा देखें',
    'Connection preferences, alert contacts, and safety thresholds': 'कनेक्शन प्राथमिकताएँ, आपात संपर्क और सुरक्षा सीमाएँ',
    'Safety Monitor': 'सुरक्षा मॉनिटर',
    'DriverSafe OS vehicle monitoring view': 'DriverSafe OS वाहन निगरानी दृश्य',

    // Login & First-Boot Setup Screen
    'Initial Administrator Setup': 'प्रारंभिक प्रशासक सेटअप',
    'Create the primary Administrator account to manage operators and monitor vehicle safety.': 'ऑपरेटरों को प्रबंधित करने और वाहन सुरक्षा की निगरानी के लिए मुख्य प्रशासक खाता बनाएँ।',
    'Full Name': 'पूरा नाम',
    'Administrator name': 'प्रशासक का नाम',
    'Admin User ID': 'एडमिन यूज़र ID',
    'Mobile Number (Optional)': 'मोबाइल नंबर (वैकल्पिक)',
    'Password': 'पासवर्ड',
    'Minimum 6 characters': 'कम से कम 6 अक्षर',
    'Confirm Password': 'पासवर्ड की पुष्टि करें',
    'Re-enter password': 'पासवर्ड फिर से दर्ज करें',
    'Creating Account...': 'खाता बनाया जा रहा है...',
    'Create Administrator Account': 'प्रशासक खाता बनाएँ',
    'Already configured? Go to Sign In': 'पहले से सेटअप है? साइन इन पर जाएँ',
    'Welcome Back': 'वापसी पर स्वागत है',
    'Sign in with your User ID and password to continue.': 'जारी रखने के लिए अपनी यूज़र ID और पासवर्ड से साइन इन करें।',
    'User ID': 'यूज़र ID',
    'Enter your User ID': 'अपनी यूज़र ID दर्ज करें',
    'Enter your password': 'अपना पासवर्ड दर्ज करें',
    'Show password': 'पासवर्ड दिखाएँ',
    'Hide password': 'पासवर्ड छिपाएँ',
    'Remember Me': 'मुझे याद रखें',
    'Signing In...': 'साइन इन हो रहा है...',
    'Sign In': 'साइन इन करें',
    'DriverSafe OS v2.4 • Hardware Safety Monitoring': 'DriverSafe OS v2.4 • हार्डवेयर सुरक्षा निगरानी',

    // Overview & Monitoring Session Strip
    'Hi, {{name}}': 'नमस्ते, {{name}}',
    'Monitoring Active • {{code}}': 'निगरानी सक्रिय • {{code}}',
    'No vehicle assigned': 'कोई वाहन आवंटित नहीं',
    'Start Monitoring': 'निगरानी शुरू करें',
    'Starting...': 'शुरू हो रहा है...',
    'Stop Monitoring': 'निगरानी बंद करें',
    'Stopping...': 'बंद हो रहा है...',
    'Operators': 'ऑपरेटर्स',
    'Safety History': 'सुरक्षा इतिहास',
    'Safety Status': 'सुरक्षा स्थिति',
    'System standby': 'सिस्टम स्टैंडबाय',
    'Safety stop engaged': 'सुरक्षा रोक सक्रिय',
    'Output: {{pct}}%': 'आउटपुट: {{pct}}%',
    'Output: No Data': 'आउटपुट: कोई डेटा नहीं',
    'Active Sensors': 'सक्रिय सेंसर',
    'Sensors reporting live': 'सेंसर लाइव डेटा भेज रहे हैं',
    'Obstacle Clearance': 'अवरोध दूरी',
    'Object Ahead': 'सामने वस्तु है',
    'Path Clear': 'रास्ता साफ़ है',
    'Distance radar active': 'दूरी रडार सक्रिय',
    'Forward sensor view': 'सामने का सेंसर दृश्य',

    // Recently Registered Operators & Review Modal
    'Recently Registered Operators': 'हाल ही में पंजीकृत ऑपरेटर्स',
    'Latest operator registrations and vehicle assignment status': 'नवीनतम ऑपरेटर पंजीकरण और वाहन आवंटन स्थिति',
    'New Registrations': 'नए पंजीकरण',
    'Last {{days}} Days': 'पिछले {{days}} दिन',
    'View All': 'सभी देखें',
    'Loading recently registered operators...': 'हाल के ऑपरेटर लोड हो रहे हैं...',
    'No operators registered yet. Use View All to add and assign your first operator.': 'अभी कोई ऑपरेटर पंजीकृत नहीं है। पहला ऑपरेटर जोड़ने के लिए "सभी देखें" चुनें।',
    'Registered: {{date}}': 'पंजीकृत: {{date}}',
    'Vehicle Assigned': 'वाहन आवंटित',
    'Awaiting Vehicle Assignment': 'वाहन आवंटन की प्रतीक्षा',
    'Account Inactive': 'खाता निष्क्रिय',
    'Account deactivated': 'खाता निष्क्रिय है',
    'No vehicle assigned yet.': 'अभी कोई वाहन आवंटित नहीं है।',
    'Review Profile': 'प्रोफ़ाइल समीक्षा',
    'Review Operator Profile': 'ऑपरेटर प्रोफ़ाइल समीक्षा',
    'Verify operator details, vehicle allocation, and account status.': 'ऑपरेटर विवरण, वाहन आवंटन और खाता स्थिति की जाँच करें।',
    'Registered {{date}}': 'पंजीकृत {{date}}',
    'Mobile Number': 'मोबाइल नंबर',
    'Age': 'आयु',
    '{{age}} yrs': '{{age}} वर्ष',
    'Driving License No.': 'ड्राइविंग लाइसेंस नं.',
    'Driving License Number': 'ड्राइविंग लाइसेंस नंबर',
    'Gender': 'लिंग',
    'Not specified': 'निर्दिष्ट नहीं',
    'Current Vehicle Allocation': 'वर्तमान वाहन आवंटन',
    'Assign or Change Vehicle': 'वाहन आवंटित करें या बदलें',
    'Each registered vehicle can only be assigned to one active operator at a time.': 'प्रत्येक पंजीकृत वाहन एक समय में केवल एक सक्रिय ऑपरेटर को आवंटित किया जा सकता है।',
    'No vehicle assigned yet (Unassigned)': 'अभी कोई वाहन आवंटित नहीं (अनावंटित)',
    'Assign Vehicle': 'वाहन आवंटित करें',
    'Change Assignment': 'आवंटन बदलें',
    'Confirm Vehicle Assignment Change': 'वाहन आवंटन बदलने की पुष्टि करें',
    'Change assigned vehicle for {{name}} from {{from}} to {{to}}?': '{{name}} के लिए आवंटित वाहन को {{from}} से {{to}} में बदलें?',
    'Confirm Assignment': 'आवंटन की पुष्टि करें',
    'Updating...': 'अपडेट हो रहा है...',
    'Unassigned (No vehicle assigned yet)': 'अनावंटित (अभी कोई वाहन नहीं)',
    'Unassigned': 'अनावंटित',
    'Confirm Account Deactivation': 'खाता निष्क्रिय करने की पुष्टि करें',
    'Deactivating {{name}} ({{id}}) will immediately end active sessions and block dashboard sign-in.': '{{name}} ({{id}}) को निष्क्रिय करने से सक्रिय सत्र तुरंत समाप्त हो जाएँगे और लॉगिन बंद हो जाएगा।',
    'Confirm Deactivate': 'निष्क्रिय करने की पुष्टि करें',
    'Deactivating...': 'निष्क्रिय हो रहा है...',
    'Deactivate Account': 'खाता निष्क्रिय करें',
    'Activate Account': 'खाता सक्रिय करें',
    'Cancel': 'रद्द करें',
    'Close': 'बंद करें',

    // Drive System & Overview Protection / Location Card
    'Drive System & Safety Sensors': 'ड्राइव सिस्टम और सुरक्षा सेंसर',
    'Live vehicle protection status and active hardware sensor readings': 'लाइव वाहन सुरक्षा स्थिति और सक्रिय हार्डवेयर सेंसर रीडिंग',
    'Automatic safety speed & stop control': 'स्वचालित सुरक्षा गति और स्टॉप नियंत्रण',
    'Drive Output': 'ड्राइव आउटपुट',
    'Safety Reason': 'सुरक्षा कारण',
    'Audible warning alarm': 'श्रव्य चेतावनी अलार्म',
    'Audible Alarm Active': 'चेतावनी अलार्म सक्रिय',
    'Silent — Normal': 'शांत — सामान्य',
    'Audio Check': 'ऑडियो जाँच',
    'Test Sound': 'ध्वनि जाँचें',
    'Safety Sensor Grid': 'सुरक्षा सेंसर ग्रिड',
    'Automatic Safety Protection': 'स्वचालित सुरक्षा संरक्षण',
    'Critical hazards stop the drive motor automatically; warning alerts sound an alarm without stopping motion.': 'गंभीर खतरों पर मोटर अपने आप रुक जाती है; चेतावनी अलर्ट में बिना रोके अलार्म बजता है।',
    'View Details →': 'विवरण देखें →',
    'Normal Driving': 'सामान्य ड्राइविंग',
    'Motor Runs': 'मोटर चलती है',
    'Drowsiness': 'झपकी / नींद',
    'Auto Stop': 'स्वचालित रोक',
    'Front Obstacle': 'सामने अवरोध',
    'Close Proximity': 'अत्यधिक निकटता',
    'Audio Alert': 'ऑडियो अलर्ट',
    'Air Quality': 'वायु गुणवत्ता',
    'Current Coordinates': 'वर्तमान निर्देशांक',
    'Vehicle GPS': 'वाहन GPS',
    'Live Device': 'लाइव डिवाइस',
    'Open Live Map': 'लाइव मानचित्र खोलें',

    // Operator Management Page
    'Manage vehicle operators, account status, and monitoring session records.': 'वाहन ऑपरेटरों, खाता स्थिति और निगरानी सत्र रिकॉर्ड का प्रबंधन करें।',
    'Operators ({{count}})': 'ऑपरेटर्स ({{count}})',
    'Monitoring Sessions': 'निगरानी सत्र',
    '+ Add Operator': '+ ऑपरेटर जोड़ें',
    'Search by name, Operator ID, or vehicle...': 'नाम, ऑपरेटर ID या वाहन से खोजें...',
    'Operator ID': 'ऑपरेटर ID',
    'Assigned Vehicle': 'आवंटित वाहन',
    'Status': 'स्थिति',
    'Actions': 'कार्रवाई',
    'Loading operators...': 'ऑपरेटर्स लोड हो रहे हैं...',
    'No operators found. Click "Add Operator" to register one.': 'कोई ऑपरेटर नहीं मिला। नया जोड़ने के लिए "ऑपरेटर जोड़ें" पर क्लिक करें।',
    'Edit': 'संपादित करें',
    'Deactivate': 'निष्क्रिय करें',
    'Activate': 'सक्रिय करें',
    'Deactivate {{name}} ({{id}})? Active sign-in and monitoring sessions will end immediately.': 'क्या {{name}} ({{id}}) को निष्क्रिय करें? सक्रिय लॉगिन और निगरानी सत्र तुरंत समाप्त हो जाएँगे।',
    'Session': 'सत्र',
    'Started': 'शुरू हुआ',
    'Ended': 'समाप्त हुआ',
    'Alerts': 'अलर्ट्स',
    'No vehicle monitoring sessions recorded yet.': 'अभी तक कोई वाहन निगरानी सत्र दर्ज नहीं हुआ है।',
    'In Progress': 'जारी है',
    'Add Operator': 'ऑपरेटर जोड़ें',
    'Edit Operator': 'ऑपरेटर संपादित करें',
    'Choose Photo': 'फ़ोटो चुनें',
    'PNG, JPG, or WebP (max 2 MB)': 'PNG, JPG या WebP (अधिकतम 2 MB)',
    'Operator full name': 'ऑपरेटर का पूरा नाम',
    'Reset Password (Optional)': 'पासवर्ड रीसेट (वैकल्पिक)',
    'Initial Password': 'प्रारंभिक पासवर्ड',
    'Leave blank to keep current': 'वर्तमान रखने के लिए खाली छोड़ें',
    'Gender (Optional)': 'लिंग (वैकल्पिक)',
    'Prefer not to say': 'बताना नहीं चाहते',
    'Male': 'पुरुष',
    'Female': 'महिला',
    'Other': 'अन्य',
    'Saving...': 'सहेजा जा रहा है...',
    'Save Changes': 'बदलाव सहेजें',
    'Create Operator': 'ऑपरेटर बनाएँ',

    // Profile Page
    'Upload Profile Picture': 'प्रोफ़ाइल फ़ोटो अपलोड करें',
    'Uploading...': 'अपलोड हो रहा है...',
    'PNG, JPG, or WebP up to 2 MB': 'PNG, JPG या WebP (2 MB तक)',
    'License No.': 'लाइसेंस नं.',
    'Personal Information': 'व्यक्तिगत जानकारी',
    'Update your permitted contact and driver profile details.': 'अपना अनुमत संपर्क और ड्राइवर प्रोफ़ाइल विवरण अपडेट करें।',
    'Save Profile': 'प्रोफ़ाइल सहेजें',
    'Not Assigned': 'आवंटित नहीं',
    'Update your sign-in password securely.': 'अपना लॉगिन पासवर्ड सुरक्षित रूप से अपडेट करें।',
    'Show Passwords': 'पासवर्ड दिखाएँ',
    'Hide Passwords': 'पासवर्ड छिपाएँ',
    'Current Password': 'वर्तमान पासवर्ड',
    'New Password': 'नया पासवर्ड',
    'Confirm New Password': 'नए पासवर्ड की पुष्टि करें',
    'Updating Password...': 'पासवर्ड अपडेट हो रहा है...',
    'Update Password': 'पासवर्ड अपडेट करें',

    // Vehicle Location View
    'Vehicle GPS Receiver': 'वाहन GPS रिसीवर',
    'Dedicated on-board satellite tracking': 'ऑन-बोर्ड सैटेलाइट ट्रैकिंग',
    'Coordinates': 'निर्देशांक',
    'Speed / Satellites': 'गति / सैटेलाइट्स',
    'Cellular Network Fallback': 'सेल्युलर नेटवर्क बैकअप',
    'Approximate tower positioning': 'अनुमानित टावर स्थिति',
    'Modem Status': 'मॉडेम स्थिति',
    'Estimated Accuracy': 'अनुमानित सटीकता',
    'Device Live Location': 'डिवाइस लाइव स्थान',
    'Current browser GPS position': 'वर्तमान ब्राउज़र GPS स्थिति',
    'Accuracy & Speed': 'सटीकता और गति',

    // Ultrasonic Radar View
    'Forward Obstacle Distance Monitor': 'सामने अवरोध दूरी मॉनिटर',
    'Monitors distance in front of the vehicle to alert the driver and assist collision prevention.': 'ड्राइवर को सचेत करने और टकराव रोकने के लिए वाहन के आगे की दूरी मापता है।',
    'Enable Proximity Monitoring': 'दूरी निगरानी चालू करें',
    'Forward Proximity Range': 'सामने की निकटता सीमा',
    'Real-time obstacle buffer indicator': 'रीयल-टाइम अवरोध बफ़र संकेतक',
    'Vehicle Front Bumper': 'वाहन का अगला बंपर',
    'Nearest Object': 'निकटतम वस्तु',
    'Proximity Safety Zones': 'निकटता सुरक्षा क्षेत्र',
    'Caution Alert': 'सावधानी अलर्ट',
    'Emergency Stop': 'आपातकालीन रोक',
    'Signal Status': 'सिग्नल स्थिति',
    'Receiving Readings': 'रीडिंग प्राप्त हो रही है',
    'Sensor State': 'सेंसर स्थिति',
    'Operational': 'संचालित',
    'Fail-Safe Protection:': 'फ़ेल-सेफ़ सुरक्षा:',
    'If the distance sensor is unplugged or loses signal, the vehicle never performs an unexpected emergency stop.': 'यदि दूरी सेंसर निकला हो या सिग्नल खो दे, तो वाहन अनावश्यक आपात रोक नहीं लगाता।',
    'Recent Distance Trend': 'हाल की दूरी का रुझान',
    'Centimetres (cm)': 'सेंटीमीटर (cm)',
    'Distance sensor not attached': 'दूरी सेंसर जुड़ा नहीं है',

    // Live Sensors View
    'Safety Sensor Monitoring': 'सुरक्षा सेंसर निगरानी',
    'Live readings and alert status for all connected vehicle and driver monitoring sensors.': 'सभी जुड़े वाहन और ड्राइवर सुरक्षा सेंसर की लाइव रीडिंग और अलर्ट स्थिति।',
    'Drowsiness & eye closure detection': 'नींद और आँख बंद होने की पहचान',
    'Sensor Level': 'सेंसर स्तर',
    'Drowsiness Timer': 'नींद टाइमर',
    'Forward obstacle sensing': 'सामने अवरोध संवेदन',
    'Forward Path Status': 'सामने के रास्ते की स्थिति',
    'Object Detected — Safety Stop Active': 'वस्तु मिली — सुरक्षा रोक सक्रिय',
    'Safety Action': 'सुरक्षा कार्रवाई',
    'Automatic Motor Stop': 'स्वचालित मोटर रोक',
    'Cabin alcohol vapor level': 'केबिन में शराब वाष्प स्तर',
    'Reading': 'रीडिंग',
    'Triggers audible warning without abrupt motor cutoff': 'मोटर अचानक बंद किए बिना चेतावनी अलार्म बजाता है',
    'Smoke & cabin air safety': 'धुआँ और केबिन वायु सुरक्षा',
    'Air Quality Index': 'वायु गुणवत्ता सूचकांक',
    'Monitors cabin ventilation & harmful fumes': 'केबिन वेंटिलेशन और हानिकारक गैसों की निगरानी करता है',
    'Collision & heavy impact alert': 'टकराव और तेज़ झटका अलर्ट',
    'Impact State': 'झटका स्थिति',
    'Impact Detected — Emergency Stop': 'झटका मिला — आपातकालीन रोक',
    'Vehicle Stable — No Impact': 'वाहन स्थिर — कोई झटका नहीं',
    'Immediate Stop & Alert': 'तुरंत रोक और अलर्ट',
    'Forward distance measurement': 'सामने की दूरी माप',
    'Measured Clearance': 'मापी गई दूरी',
    'Alert Limits': 'अलर्ट सीमाएँ',
    'Heart Rate Monitor': 'हृदय गति मॉनिटर',
    'Optional driver health sensor': 'वैकल्पिक ड्राइवर स्वास्थ्य सेंसर',
    'Optional biometric monitoring channel': 'वैकल्पिक बायोमेट्रिक निगरानी चैनल',
    'Steering Grip Sensor': 'स्टीयरिंग ग्रिप सेंसर',
    'Optional hands-on-wheel sensor': 'वैकल्पिक स्टीयरिंग पकड़ सेंसर',
    'Optional steering contact monitor': 'वैकल्पिक स्टीयरिंग संपर्क मॉनिटर',
    'Emergency SMS readiness': 'आपातकालीन SMS तैयारी',
    'Alert Routing': 'अलर्ट रूटिंग',
    'Configure →': 'कॉन्फ़िगर करें →',

    // Vehicle Safety Status View
    'Vehicle Safety & Protection Logic': 'वाहन सुरक्षा एवं संरक्षण तर्क',
    'Active hazard priority rules and automatic vehicle stop protection.': 'सक्रिय खतरा प्राथमिकता नियम और स्वचालित वाहन रोक सुरक्षा।',
    'Hazard Priority Rules': 'खतरा प्राथमिकता नियम',
    'Critical stop conditions — prolonged driver eye closure, forward path obstacles, close proximity hazards, or collision impact — always take priority over warning-only alerts like alcohol or cabin air quality, bringing the vehicle to an immediate stop.': 'गंभीर रोक स्थितियाँ — देर तक आँखें बंद रहना, सामने अवरोध, बहुत नज़दीक खतरा, या टकराव का झटका — हमेशा केवल चेतावनी अलर्ट (जैसे शराब या वायु गुणवत्ता) से ऊपर रहती हैं और वाहन को तुरंत रोकती हैं।',
    'Current Safety State': 'वर्तमान सुरक्षा स्थिति',
    'Active Safety Reason': 'सक्रिय सुरक्षा कारण',
    'Cabin Alert Alarm': 'केबिन अलर्ट अलार्म',
    'Alerting': 'अलर्ट बज रहा है',
    'Silent': 'शांत',
    'Fatigue & Recovery Timing': 'थकान और रिकवरी समय',
    'Eye Closure Duration': 'आँख बंद रहने की अवधि',
    'Startup & Recovery Confirmation': 'स्टार्टअप और रिकवरी पुष्टि',
    'Confirms safe driving conditions for 4 seconds after startup or obstacle recovery.': 'स्टार्टअप या अवरोध हटने के बाद 4 सेकंड तक सुरक्षित स्थिति की पुष्टि करता है।',

    // Analytics View
    'Historical Sensor Summary': 'ऐतिहासिक सेंसर सारांश',
    'Aggregated vehicle safety metrics and recorded alerts across the selected timeframe.': 'चयनित समय अवधि के वाहन सुरक्षा आँकड़े और दर्ज अलर्ट।',
    'Today (24h)': 'आज (24 घंटे)',
    'Past 7 Days': 'पिछले 7 दिन',
    'Past 30 Days': 'पिछले 30 दिन',
    'Recorded Readings': 'दर्ज रीडिंग्स',
    'Total logged records': 'कुल लॉग रिकॉर्ड',
    'Safety Alerts': 'सुरक्षा अलर्ट्स',
    'Sensor Trends': 'सेंसर रुझान',
    'Recent 30-sample trends for alertness, cabin air quality, alcohol level, and obstacle distance.': 'सतर्कता, केबिन वायु गुणवत्ता, शराब स्तर और दूरी के हालिया 30 नमूनों का रुझान।',
    'Last 30 readings': 'पिछली 30 रीडिंग्स',
    'Current': 'वर्तमान',
    'Min': 'न्यूनतम',
    'Max': 'अधिकतम',
    'Samples': 'नमूने',
    'Trip Summary': 'यात्रा सारांश',
    'Trip Recording': 'यात्रा रिकॉर्ड हो रही है',
    'Track trip duration, distance traveled, speed, and safety events during active journeys.': 'सक्रिय यात्रा के दौरान समय, दूरी, गति और सुरक्षा घटनाएँ ट्रैक करें।',
    'Start Trip': 'यात्रा शुरू करें',
    'End Trip': 'यात्रा समाप्त करें',
    'Duration': 'अवधि',
    'Distance': 'दूरी',
    'Average Speed': 'औसत गति',
    'Peak Speed': 'अधिकतम गति',
    'Warnings': 'चेतावनियाँ',
    'Safety Stops': 'सुरक्षा रोक',
    'Date': 'दिनांक',
    'Time': 'समय',
    'Avg Speed': 'औसत गति',
    'Stops': 'रोक',
    'No Recorded Trips': 'कोई दर्ज यात्रा नहीं',
    'Select "Start Trip" above to record trip metrics and safety events.': 'यात्रा आँकड़े और सुरक्षा घटनाएँ दर्ज करने के लिए ऊपर "यात्रा शुरू करें" चुनें।',
    'Vehicle Safety Score': 'वाहन सुरक्षा स्कोर',
    'Weighted safety index combining driver alertness, obstacle clearance, cabin environment, and drive status.': 'ड्राइवर सतर्कता, अवरोध दूरी, केबिन वातावरण और ड्राइव स्थिति पर आधारित सुरक्षा सूचकांक।',
    'Overall Index': 'समग्र सूचकांक',
    '1. Driver Alertness (30%)': '1. ड्राइवर सतर्कता (30%)',
    '2. Collision Clearance (25%)': '2. टकराव दूरी सुरक्षा (25%)',
    '3. Cabin Environment (20%)': '3. केबिन वातावरण (20%)',
    '4. Drive Control Status (15%)': '4. ड्राइव नियंत्रण स्थिति (15%)',
    '5. Monitoring Connection (10%)': '5. निगरानी कनेक्शन (10%)',

    // Safety Event History
    'Chronological record of safety alerts, drive cutoffs, and system recoveries.': 'सुरक्षा अलर्ट, मोटर कटऑफ़ और सिस्टम रिकवरी का क्रमिक रिकॉर्ड।',
    'Export CSV': 'CSV निर्यात करें',
    'Clear History': 'इतिहास साफ़ करें',
    'Clear all recorded safety history?': 'क्या सभी दर्ज सुरक्षा इतिहास साफ़ करें?',
    'Filter:': 'फ़िल्टर:',
    'All ({{count}})': 'सभी ({{count}})',
    'Critical': 'गंभीर',
    'Recovery': 'रिकवरी',
    'Info': 'जानकारी',
    'All Operators': 'सभी ऑपरेटर्स',
    'Search history...': 'इतिहास खोजें...',
    'Severity': 'गंभीरता',
    'Sensor': 'सेंसर',
    'Event': 'घटना',
    'Details': 'विवरण',
    'Drive Status': 'ड्राइव स्थिति',
    'Acknowledge': 'स्वीकृत करें',

    // Hardware & Connections View
    'Live controller connection status, peripheral links, and hardware wiring reference.': 'लाइव कंट्रोलर कनेक्शन स्थिति, पेरिफ़ेरल लिंक और हार्डवेयर वायरिंग संदर्भ।',
    'Hardware Console': 'हार्डवेयर कंसोल',
    'Hide Data Console': 'डेटा कंसोल छिपाएँ',
    'Vehicle Controller': 'वाहन कंट्रोलर',
    'Live Data Stream': 'लाइव डेटा स्ट्रीम',
    'GPS Receiver': 'GPS रिसीवर',
    'Cellular Alert Link': 'सेल्युलर अलर्ट लिंक',
    'Waiting for Data': 'डेटा की प्रतीक्षा',
    'Locked': 'लॉक है',
    'No Fix': 'सिग्नल नहीं',
    'Waiting for GPS signal': 'GPS सिग्नल की प्रतीक्षा है',
    'Modem Connected': 'मॉडेम जुड़ा है',
    'Controller Wiring & Pin Reference': 'कंट्रोलर वायरिंग और पिन संदर्भ',
    'Hardware pin allocation for the ESP32 DevKit V1 safety controller.': 'ESP32 DevKit V1 सुरक्षा कंट्रोलर के लिए हार्डवेयर पिन आवंटन।',
    'Voice Style': 'आवाज़ की शैली',
    'Vehicle Profile & Cloud Sync': 'वाहन प्रोफ़ाइल और क्लाउड सिंक',
    'Configure vehicle identity and synchronize safety history with cloud storage.': 'वाहन की पहचान सेट करें और सुरक्षा इतिहास को क्लाउड स्टोरेज से सिंक करें।',
    'Cloud Connected': 'क्लाउड जुड़ा है',
    'Local Only': 'केवल लोकल',
    'Synced Readings': 'सिंक की गई रीडिंग्स',
    'Safety Component': 'सुरक्षा घटक',
    'Controller Pin': 'कंट्रोलर पिन',
    'Signal Type': 'सिग्नल प्रकार',
    'Supply': 'सप्लाई',
    'Function & Behavior': 'कार्य और व्यवहार',

    // Thresholds & Calibration
    'Adjust sensor sensitivity limits and alert triggers saved to the vehicle safety controller.': 'वाहन सुरक्षा कंट्रोलर में सहेजी गई सेंसर संवेदनशीलता और अलर्ट सीमाएँ बदलें।',
    'Restore Defaults': 'डिफ़ॉल्ट बहाल करें',
    'Restore default safety thresholds?': 'क्या डिफ़ॉल्ट सुरक्षा सीमाएँ बहाल करें?',
    'Read-Only View: Safety thresholds and hardware calibration limits can only be modified by an Administrator.': 'केवल-पठनीय दृश्य: सुरक्षा सीमाएँ और हार्डवेयर कैलिब्रेशन केवल प्रशासक द्वारा बदले जा सकते हैं।',
    'Driver Eye Monitoring Sensitivity': 'ड्राइवर आँख निगरानी संवेदनशीलता',
    'Trigger Mode:': 'ट्रिगर मोड:',
    'Below Threshold': 'सीमा से नीचे',
    'Above Threshold': 'सीमा से ऊपर',
    'Drowsiness Trigger Delay': 'नींद ट्रिगर देरी',
    'Alcohol Detection Alert Limit': 'शराब पहचान अलर्ट सीमा',
    'Air Quality Alert Limit': 'वायु गुणवत्ता अलर्ट सीमा',
    'Object Detection Signal Mode': 'अवरोध पहचान सिग्नल मोड',
    'Standard Mode': 'मानक मोड',
    'Inverted Mode': 'उल्टा मोड',
    'Obstacle Stop Distance': 'अवरोध रोक दूरी',
    'Read From Controller': 'कंट्रोलर से पढ़ें',
    'Save & Apply Calibration': 'सहेजें और लागू करें',
    'Motor Control Panel': 'मोटर नियंत्रण पैनल',
    'Requested Speed': 'अनुरोधित गति',
    'Actual Speed': 'वास्तविक गति',
    'Start / Forward': 'शुरू करें / आगे बढ़ाएँ',
    'Auto Mode': 'ऑटो मोड',
    'Manual Mode': 'मैनुअल मोड',
    'Confirm Motor Start': 'मोटर शुरू करने की पुष्टि करें',
    'Safety Override Active': 'सुरक्षा ओवरराइड सक्रिय',
    'Speed Slider': 'गति स्लाइडर',
    'Connection Mode': 'कनेक्शन मोड',
    'Connect USB (Web Serial)': 'USB जोड़ें (Web Serial)',
    'Connect Wi-Fi (ESP32 AP)': 'Wi-Fi जोड़ें (ESP32 AP)',
    'Disconnect': 'डिस्कनेक्ट करें',
    'Last Telemetry': 'अंतिम टेलीमेट्री',
    'Calibration Warning: Sensor readings and thresholds must be calibrated using the actual hardware before vehicle testing.': 'कैलिब्रेशन चेतावनी: वाहन परीक्षण से पहले वास्तविक हार्डवेयर पर सेंसर रीडिंग और सीमाओं को कैलिब्रेट करना आवश्यक है।',
    'Send Thresholds to ESP32': 'ESP32 को सीमाएँ भेजें',

    // Settings View
    'Configure controller connection preferences, alert audio, telemetry sync, and emergency contacts.': 'कंट्रोलर कनेक्शन, अलर्ट ऑडियो, टेलीमेट्री सिंक और आपातकालीन संपर्क कॉन्फ़िगर करें।',
    'Controller Connection': 'कंट्रोलर कनेक्शन',
    'Active Port': 'सक्रिय पोर्ट',
    'Communication Speed': 'संचार गति',
    '115200 bps (Standard)': '115200 bps (मानक)',
    'USB controller link is managed automatically to ensure steady real-time safety updates.': 'स्थिर रीयल-टाइम सुरक्षा अपडेट के लिए USB कंट्रोलर लिंक अपने आप प्रबंधित होता है।',
    'Alert Audio Settings': 'अलर्ट ऑडियो सेटिंग्स',
    'Cabin Warning Volume': 'केबिन चेतावनी वॉल्यूम',
    'Test Warning Sound': 'चेतावनी ध्वनि जाँचें',
    'Vehicle Profile & Cloud Sync': 'वाहन प्रोफ़ाइल और क्लाउड सिंक',
    'Configure vehicle identity and synchronize safety history with cloud storage.': 'वाहन पहचान कॉन्फ़िगर करें और सुरक्षा इतिहास को क्लाउड से सिंक करें।',
    'Cloud Connected': 'क्लाउड जुड़ा है',
    'Local Only': 'केवल स्थानीय',
    'Synced Readings': 'सिंक रीडिंग्स',
    'Synced Alerts': 'सिंक अलर्ट्स',
    'Vehicle Name / ID': 'वाहन नाम / ID',
    'Sync Frequency': 'सिंक आवृत्ति',
    'Every 5 Seconds': 'हर 5 सेकंड',
    'Every 10 Seconds': 'हर 10 सेकंड',
    'Every 30 Seconds': 'हर 30 सेकंड',
    'Sync Records Now': 'रिकॉर्ड अभी सिंक करें',
    'Record Hardware Snapshot': 'हार्डवेयर स्नैपशॉट सहेजें',
    'Emergency SMS & Cellular Alerts': 'आपातकालीन SMS और सेल्युलर अलर्ट',
    'Manage emergency contacts, automatic alert delivery channels, and fallback preferences.': 'आपात संपर्क, स्वचालित अलर्ट चैनल और बैकअप प्राथमिकताएँ प्रबंधित करें।',
    'Check Cellular Modem': 'सेल्युलर मॉडेम जाँचें',
    'Checking Modem...': 'मॉडेम जाँचा जा रहा है...',
    'Refresh Status': 'स्थिति रीफ्रेश करें',
    'Cloud SMS Backup': 'क्लाउड SMS बैकअप',
    'Service': 'सेवा',
    'Configured': 'कॉन्फ़िगर है',
    'Delivery Report': 'डिलीवरी रिपोर्ट',
    'Last Sent': 'अंतिम भेजा गया',
    'Primary Channel': 'प्राथमिक चैनल',
    'Backup Channel': 'बैकअप चैनल',
    'Backup Result': 'बैकअप परिणाम',
    'Disabled': 'अक्षम',
    'Emergency Contacts & Alert Policy': 'आपातकालीन संपर्क और अलर्ट नीति',
    'Configure authorized phone numbers to notify automatically during critical safety events.': 'गंभीर सुरक्षा घटनाओं पर स्वतः सूचित करने के लिए अधिकृत फ़ोन नंबर दर्ज करें।',
    'Save Emergency Contacts': 'आपात संपर्क सहेजें',
    'Country Code': 'देश कोड',
    'Primary Contact': 'प्राथमिक संपर्क',
    'Secondary Contact': 'द्वितीयक संपर्क',
    'Delivery Preference': 'वितरण प्राथमिकता',
    'Enable Emergency SMS Alerts': 'आपातकालीन SMS अलर्ट चालू करें',
    'Automatic Backup Failover': 'स्वचालित बैकअप फ़ेलओवर',
    'Cellular GSM Module Installed': 'सेल्युलर GSM मॉड्यूल स्थापित है',
    'Send Test SMS': 'परीक्षण SMS भेजें',
    'Test Cellular Modem': 'सेल्युलर मॉडेम जाँचें',
    'Test Cloud SMS': 'क्लाउड SMS जाँचें',
    'Test Dual Alert': 'डुअल अलर्ट जाँचें',
    'Emergency Alert Delivery History': 'आपातकालीन अलर्ट वितरण इतिहास',
    'No emergency SMS alerts sent yet.': 'अभी तक कोई आपातकालीन SMS अलर्ट नहीं भेजा गया है।',
    'Administrator Access Only: Cloud synchronization, cellular modem configuration, and emergency SMS contact routing can only be managed by an Administrator.': 'केवल प्रशासक पहुँच: क्लाउड सिंक, सेल्युलर मॉडेम और आपातकालीन SMS संपर्क केवल प्रशासक द्वारा प्रबंधित किए जा सकते हैं।',

    // Monitoring / Hardware / Common Messages & Errors
    'Monitoring Session Started': 'निगरानी सत्र शुरू हुआ',
    'Active monitoring linked to {{code}}.': 'सक्रिय निगरानी सत्र {{code}} से जुड़ गया है।',
    'Unable to Start Monitoring': 'निगरानी शुरू नहीं हो सकी',
    'Monitoring Session Ended': 'निगरानी सत्र समाप्त हुआ',
    'Vehicle monitoring session ended and end time recorded.': 'वाहन निगरानी सत्र समाप्त हुआ और समाप्ति समय दर्ज हो गया।',
    'Unable to Stop Session': 'सत्र बंद नहीं हो सका',
    'Vehicle safety monitoring connection established.': 'वाहन सुरक्षा निगरानी कनेक्शन जुड़ गया है।',
    'USB Port Unavailable': 'USB पोर्ट उपलब्ध नहीं है',
    'Vehicle controller connection closed safely.': 'वाहन कंट्रोलर कनेक्शन सुरक्षित रूप से बंद किया गया।',
    'Profile picture updated.': 'प्रोफ़ाइल फ़ोटो अपडेट हो गई।',
    'Profile saved.': 'प्रोफ़ाइल सहेजी गई।',
    'Profile Updated': 'प्रोफ़ाइल अपडेट हुई',
    'Your profile details were updated cleanly.': 'आपका प्रोफ़ाइल विवरण सफलतापूर्वक अपडेट हो गया।',
    'Password updated cleanly.': 'पासवर्ड सफलतापूर्वक बदल गया।',
    'Operator Created': 'ऑपरेटर बनाया गया',
    'Operator Updated': 'ऑपरेटर अपडेट हुआ',
    'Operator Activated': 'ऑपरेटर सक्रिय हुआ',
    'Operator Deactivated': 'ऑपरेटर निष्क्रिय हुआ',
    'Vehicle Assignment Updated': 'वाहन आवंटन अपडेट हुआ',
    'Vehicle Unassigned': 'वाहन हटाया गया',
    'Update Failed': 'अपडेट विफल रहा',
    'Invalid User ID or password.': 'अमान्य यूज़र ID या पासवर्ड।',
    'Current password is incorrect.': 'वर्तमान पासवर्ड गलत है।',
    'New password must be different from current password.': 'नया पासवर्ड वर्तमान पासवर्ड से अलग होना चाहिए।',
    'New password must be at least 6 characters.': 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
    'New password confirmation does not match.': 'नया पासवर्ड और पुष्टि मेल नहीं खाते।',
    'Passwords do not match.': 'पासवर्ड मेल नहीं खाते।',
    'Enter both your User ID and password.': 'कृपया यूज़र ID और पासवर्ड दोनों दर्ज करें।',
    'Please complete all required Administrator setup fields.': 'कृपया सभी आवश्यक प्रशासक सेटअप फ़ील्ड भरें।',
    'Administrator setup is already complete.': 'प्रशासक सेटअप पहले से पूरा हो चुका है।',
    'Administrator setup is already complete. Sign in with your User ID and password.': 'प्रशासक सेटअप पहले से पूरा है। अपनी यूज़र ID और पासवर्ड से साइन इन करें।',
    'Your account is inactive. Contact an Administrator.': 'आपका खाता निष्क्रिय है। कृपया प्रशासक से संपर्क करें।',
    'Authentication required. Please sign in.': 'प्रमाणीकरण आवश्यक है। कृपया साइन इन करें।',
    'Unable to reach DriverSafe authentication service.': 'DriverSafe प्रमाणीकरण सेवा से संपर्क नहीं हो सका।',
    'Unable to complete Administrator setup.': 'प्रशासक सेटअप पूरा नहीं हो सका।',
    'Controller USB port is currently in use. Close any other serial app and click Reconnect.': 'कंट्रोलर USB पोर्ट वर्तमान में उपयोग में है। अन्य सीरियल ऐप बंद करें और पुनः जोड़ें दबाएँ।',
    'Unable to connect to vehicle controller. Check USB connection and try again.': 'वाहन कंट्रोलर से जुड़ना संभव नहीं हुआ। USB कनेक्शन जाँचकर पुनः प्रयास करें।',
    'Alert': 'चेतावनी',
    'Caution': 'सावधानी',
    'Standby': 'स्टैंडबाय',
    'Stopped': 'रुका हुआ',
    'Running': 'चल रहा है',
    'Reduced': 'सीमित',
    'Danger': 'खतरा',
    'Critical Alert': 'गंभीर अलर्ट',
    'All clear — safe driving conditions': 'सब सामान्य — सुरक्षित ड्राइविंग स्थिति',
    'Safety stop: Driver drowsiness detected': 'सुरक्षा रोक: चालक की झपकी पाई गई',
    'Safety stop: Front obstacle detected': 'सुरक्षा रोक: सामने अवरोध पाया गया',
    'Safety stop: Close object ahead': 'सुरक्षा रोक: आगे बहुत नज़दीकी वस्तु है',
    'Safety stop: Vehicle impact detected': 'सुरक्षा रोक: वाहन टकराव/झटका पाया गया',
    'Alert active: Alcohol detected': 'अलर्ट सक्रिय: अल्कोहल पाया गया',
    'Alert active: Cabin air quality warning': 'अलर्ट सक्रिय: केबिन हवा गुणवत्ता चेतावनी',
    'Normal blink detected': 'सामान्य पलक झपकना',
    'Connect Arduino UNO via USB, select the COM port above, and click Connect Hardware.': 'Arduino UNO को USB से जोड़ें, ऊपर COM पोर्ट चुनें और हार्डवेयर जोड़ें दबाएँ।',
    'Waiting for Data — Sensor telemetry stalled': 'डेटा प्रतीक्षारत — सेंसर टेलीमेट्री रुकी हुई है',
    'Waiting for Data — Controller linked, awaiting sensor packets': 'डेटा प्रतीक्षारत — कंट्रोलर जुड़ा है, सेंसर पैकेट की प्रतीक्षा',
    'Monitoring Inactive': 'निगरानी निष्क्रिय',
    'System standby': 'सिस्टम स्टैंडबाय',
    'Monitoring active': 'निगरानी सक्रिय',
    'Safety stop engaged': 'सुरक्षा रोक सक्रिय',
    'Sensors reporting live': 'सेंसर लाइव डेटा दे रहे हैं',
    'Distance radar active': 'दूरी रडार सक्रिय',
    'Forward sensor view': 'अग्रिम सेंसर दृश्य',
    'Open Map': 'मानचित्र खोलें',
    'Overview': 'अवलोकन',
    'Return to Live Overview': 'लाइव अवलोकन पर लौटें',
    'Controller': 'कंट्रोलर',
    'Connecting...': 'जुड़ रहा है...',
    'Select USB Port': 'USB पोर्ट चुनें',
    'Notifications': 'सूचनाएँ',
    'Account Settings': 'खाता सेटिंग्स',
    'Account & Profile Menu': 'खाता एवं प्रोफ़ाइल मेनू',
    'Desktop Alerts': 'डेस्कटॉप अलर्ट',
    'Alert Chimes': 'अलर्ट ध्वनि',
    'No Notifications': 'कोई सूचना नहीं',
    'Safety events and alerts will appear here.': 'सुरक्षा घटनाएँ और अलर्ट यहाँ दिखाई देंगे।',
    'Mark as read': 'पठित चिह्नित करें',
    'Dismiss': 'हटाएँ',
    'INFO': 'सूचना',
    'WARN': 'चेतावनी',
    'CRITICAL': 'गंभीर',
    'RECOVERY': 'सामान्य स्थिति',
    'Live vehicle protection status and active hardware sensor readings': 'लाइव वाहन सुरक्षा स्थिति और सक्रिय हार्डवेयर सेंसर रीडिंग',
    'Automatic safety speed & stop control': 'स्वचालित सुरक्षा गति और रोक नियंत्रण',
    'Audible warning alarm': 'श्रव्य चेतावनी अलार्म',
    'Audible Alarm Active': 'श्रव्य अलार्म सक्रिय',
    'Silent — Normal': 'शांत — सामान्य',
    'Audio Check': 'ऑडियो जाँच',
    'Ready': 'तैयार',
    'Driver breath & cabin vapor monitor': 'चालक सांस और केबिन वाष्प निगरानी',
    'Cabin smoke & hazardous gas level': 'केबिन धुआँ और हानिकारक गैस स्तर',
    'Impact & collision shock monitor': 'टकराव और झटका निगरानी',
    'Forward path collision check': 'सामने के मार्ग की टकराव जाँच',
    'Fatigue & drowsiness detection': 'थकान और झपकी की पहचान',
    'Forward proximity clearance': 'सामने की नज़दीकी दूरी',
    'Poor Air': 'खराब हवा',
    'Clean Air': 'स्वच्छ हवा',
    'Good': 'अच्छी',
    'Clear': 'साफ़',
    'Safe': 'सुरक्षित',
    'Impact': 'झटका',
    'Stop active': 'रोक सक्रिय',
    'Emergency stop': 'आपातकालीन रोक',
    'Nominal': 'सामान्य',
    'Measured': 'मापा गया',
    'Optional sensor': 'वैकल्पिक सेंसर',
    'Stop threshold': 'रोक सीमा',
    'Preferences': 'प्राथमिकताएँ',
    'Manage language and visual theme preferences across the interface.': 'इंटरफ़ेस के लिए भाषा और विज़ुअल थीम प्राथमिकताएँ प्रबंधित करें।',
    'Smart Driver Safety & Vehicle Monitoring': 'स्मार्ट चालक सुरक्षा एवं वाहन निगरानी',
    'Real-Time Safety Monitoring & Emergency Alert Platform': 'रीयल-टाइम सुरक्षा निगरानी एवं आपातकालीन अलर्ट प्लेटफ़ॉर्म',
    'Automotive Safety Monitoring Platform': 'ऑटोमोटिव सुरक्षा निगरानी प्लेटफ़ॉर्म',
    'DriverSafe OS v2.4 • Hardware Safety Monitoring': 'DriverSafe OS v2.4 • हार्डवेयर सुरक्षा निगरानी',
    'Initial Administrator Setup': 'प्रारंभिक प्रशासक सेटअप',
    'Create the primary Administrator account to manage operators and monitor vehicle safety.': 'ऑपरेटर्स के प्रबंधन और वाहन सुरक्षा निगरानी के लिए मुख्य प्रशासक खाता बनाएँ।',
    'Admin User ID': 'प्रशासक यूज़र ID',
    'Mobile Number (Optional)': 'मोबाइल नंबर (वैकल्पिक)',
    'Confirm Password': 'पासवर्ड की पुष्टि करें',
    'Administrator name': 'प्रशासक का नाम',
    'Minimum 6 characters': 'कम से कम 6 अक्षर',
    'Re-enter password': 'पासवर्ड पुनः दर्ज करें',
    'Enter your User ID': 'अपनी यूज़र ID दर्ज करें',
    'Enter your password': 'अपना पासवर्ड दर्ज करें',
    'Show password': 'पासवर्ड दिखाएँ',
    'Hide password': 'पासवर्ड छिपाएँ',
    'Create Administrator Account': 'प्रशासक खाता बनाएँ',
    'Creating Account...': 'खाता बन रहा है...',
    'Signing In...': 'साइन इन हो रहा है...',
    'Already configured? Go to Sign In': 'पहले से सेटअप है? साइन इन पर जाएँ',
    'Uploading...': 'अपलोड हो रहा है...',
    'Saving...': 'सहेजा जा रहा है...',
    'Updating...': 'अपडेट हो रहा है...',
    'Deactivating...': 'निष्क्रिय हो रहा है...',
    'Starting...': 'शुरू हो रहा है...',
    'Stopping...': 'रोका जा रहा है...',
    'Preference Save Failed': 'प्राथमिकता सहेजना विफल',
    'Gender': 'लिंग',
    'Gender (Optional)': 'लिंग (वैकल्पिक)',
    'Prefer not to say': 'बताना नहीं चाहते',
    'Male': 'पुरुष',
    'Female': 'महिला',
    'Other': 'अन्य',
    'Not specified': 'निर्दिष्ट नहीं',
    'License No.': 'लाइसेंस नं.',
    'Uploading photo...': 'फ़ोटो अपलोड हो रही है...',
    'Upload failed. Please try again.': 'अपलोड विफल रहा। कृपया पुनः प्रयास करें।',
    'Unable to upload profile picture.': 'प्रोफ़ाइल फ़ोटो अपलोड नहीं हो सकी।',
    'Select an image file.': 'कृपया एक छवि फ़ाइल चुनें।',
    'Only PNG, JPG, or WebP images are supported.': 'केवल PNG, JPG, या WebP छवियाँ समर्थित हैं।',
    'Image must be 2 MB or smaller.': 'छवि 2 MB या उससे कम होनी चाहिए।',
    'Account deactivated': 'खाता निष्क्रिय किया गया',
    'Ended': 'समाप्त',
    'In Progress': 'जारी है',
    'Reset Password (Optional)': 'पासवर्ड रीसेट करें (वैकल्पिक)',
    'Initial Password': 'प्रारंभिक पासवर्ड',
    'Leave blank to keep current': 'वर्तमान रखने के लिए खाली छोड़ें',
    'Operator full name': 'ऑपरेटर का पूरा नाम',
    'Choose Photo': 'फ़ोटो चुनें',
    'PNG, JPG, or WebP (max 2 MB)': 'PNG, JPG, या WebP (अधिकतम 2 MB)',
    'Create Operator': 'ऑपरेटर बनाएँ',
    'Save Changes': 'बदलाव सहेजें',
    'Loading operators...': 'ऑपरेटर्स लोड हो रहे हैं...',
    'No operators found. Click "Add Operator" to register one.': 'कोई ऑपरेटर नहीं मिला। नया जोड़ने के लिए "+ ऑपरेटर जोड़ें" पर क्लिक करें।',
    'No vehicle monitoring sessions recorded yet.': 'अभी तक कोई वाहन निगरानी सत्र दर्ज नहीं हुआ है।',
    'Current Vehicle Allocation': 'वर्तमान वाहन आवंटन',
    'Assign or Change Vehicle': 'वाहन आवंटित करें या बदलें',
    'Each registered vehicle can only be assigned to one active operator at a time.': 'प्रत्येक पंजीकृत वाहन एक समय में केवल एक सक्रिय ऑपरेटर को ही आवंटित किया जा सकता है।',
    'No vehicle assigned yet (Unassigned)': 'अभी कोई वाहन आवंटित नहीं (अनावंटित)',
    'Unassigned (No vehicle assigned yet)': 'अनावंटित (अभी कोई वाहन आवंटित नहीं)',
    'Change Assignment': 'आवंटन बदलें',
    'Assign Vehicle': 'वाहन आवंटित करें',
    'Confirm Vehicle Assignment Change': 'वाहन आवंटन बदलाव की पुष्टि करें',
    'Confirm Assignment': 'आवंटन पुष्टि करें',
    'Confirm Account Deactivation': 'खाता निष्क्रियण की पुष्टि करें',
    'Confirm Deactivate': 'निष्क्रिय करने की पुष्टि करें',
    'Activate Account': 'खाता सक्रिय करें',
    'Deactivate Account': 'खाता निष्क्रिय करें',
    'Change assigned vehicle for {{name}} from {{from}} to {{to}}?': '{{name}} के लिए आवंटित वाहन {{from}} से {{to}} में बदलें?',
    'Deactivating {{name}} ({{id}}) will immediately end active sessions and block dashboard sign-in.': '{{name}} ({{id}}) को निष्क्रिय करने से सक्रिय सत्र तुरंत समाप्त हो जाएँगे और डैशबोर्ड साइन-इन अवरुद्ध हो जाएगा।',
    'Deactivate {{name}} ({{id}})? Active sign-in and monitoring sessions will end immediately.': '{{name}} ({{id}}) को निष्क्रिय करें? सक्रिय साइन-इन और निगरानी सत्र तुरंत समाप्त हो जाएँगे।',
    'Loading recently registered operators...': 'हाल ही में पंजीकृत ऑपरेटर्स लोड हो रहे हैं...',
    'No operators registered yet. Use View All to add and assign your first operator.': 'अभी कोई ऑपरेटर पंजीकृत नहीं है। पहला ऑपरेटर जोड़ने के लिए सभी देखें का उपयोग करें।',
    'Filter:': 'फ़िल्टर:',
    'All': 'सभी',
    'Recovery': 'सामान्य स्थिति',
    'Info': 'सूचना',
    'Clear History': 'इतिहास साफ़ करें',
    'Clear all recorded safety history?': 'क्या सभी दर्ज सुरक्षा इतिहास साफ़ करें?',
    'Chronological record of safety alerts, drive cutoffs, and system recoveries.': 'सुरक्षा अलर्ट, ड्राइव कटऑफ़ और सिस्टम रिकवरी का कालानुक्रमिक रिकॉर्ड।',
    'Search history...': 'इतिहास खोजें...',
    'All Operators': 'सभी ऑपरेटर्स',
    'Hardware Data Console': 'हार्डवेयर डेटा कंसोल',
    'Check Link': 'लिंक जाँचें',
    'Read Settings': 'सेटिंग्स पढ़ें',
    'Reset Defaults': 'डिफ़ॉल्ट रीसेट करें',
    'Close Hardware Console': 'हार्डवेयर कंसोल बंद करें',
    'No controller messages received yet. Connect your vehicle hardware controller above to inspect incoming data.': 'अभी तक कोई कंट्रोलर संदेश प्राप्त नहीं हुआ है। डेटा देखने के लिए ऊपर अपना वाहन हार्डवेयर कंट्रोलर जोड़ें।',
    'Configure connection preferences, alert contacts, and safety thresholds': 'कनेक्शन प्राथमिकताएँ, अलर्ट संपर्क और सुरक्षा सीमाएँ कॉन्फ़िगर करें',
    'Safety Monitor': 'सुरक्षा मॉनिटर',
    'DriverSafe OS vehicle monitoring view': 'DriverSafe OS वाहन निगरानी दृश्य',
    'View Details': 'विवरण देखें',
    'Enable Tracking': 'ट्रैकिंग चालू करें',
    'Automatic Safety Protection': 'स्वचालित सुरक्षा संरक्षण',
    'Critical hazards stop the drive motor automatically; warning alerts sound an alarm without stopping motion.': 'गंभीर खतरे ड्राइव मोटर को स्वतः रोक देते हैं; चेतावनी अलर्ट बिना गति रोके अलार्म बजाते हैं।',
    'Normal Driving': 'सामान्य ड्राइविंग',
    'Drowsiness': 'झपकी / थकान',
    'Front Obstacle': 'सामने का अवरोध',
    'Close Proximity': 'अत्यधिक निकटता',
    'Motor Runs': 'मोटर चलती है',
    'Auto Stop': 'स्वचालित रोक',
    'Audio Alert': 'ऑडियो अलर्ट',
    'Current Coordinates': 'वर्तमान निर्देशांक',
    'No Location Fix': 'कोई स्थान सिग्नल नहीं',
    'Vehicle GPS': 'वाहन GPS',
    'Live Device': 'लाइव डिवाइस',
    'Time': 'समय',
    'Severity': 'गंभीरता',
    'Sensor': 'सेंसर',
    'Event': 'घटना',
    'Details': 'विवरण',
    'Drive Status': 'ड्राइव स्थिति',
    'No safety events recorded yet.': 'अभी तक कोई सुरक्षा घटना दर्ज नहीं हुई है।',
    'Forward Obstacle Distance Monitor': 'अग्रिम अवरोध दूरी मॉनिटर',
    'Monitors distance in front of the vehicle to alert the driver and assist collision prevention.': 'चालक को सचेत करने और टकराव रोकने के लिए वाहन के आगे की दूरी की निगरानी करता है।',
    'Enable Proximity Monitoring': 'दूरी निगरानी सक्षम करें',
    'Forward Proximity Range': 'अग्रिम निकटता सीमा',
    'Real-time obstacle buffer indicator': 'रीयल-टाइम अवरोध दूरी संकेतक',
    'Vehicle Front Bumper': 'वाहन फ्रंट बंपर',
    'Nearest Object': 'निकटतम वस्तु',
    'Hazard Priority Rules': 'खतरा प्राथमिकता नियम',
    'Current Safety State': 'वर्तमान सुरक्षा स्थिति',
    'Active Safety Reason': 'सक्रिय सुरक्षा कारण',
    'Cabin Alert Alarm': 'केबिन चेतावनी अलार्म',
    'Alerting': 'अलर्ट सक्रिय',
    'Silent': 'शांत',
    'Fatigue & Recovery Timing': 'थकान और रिकवरी समय',
    'Eye Closure Duration': 'आँख बंद रहने की अवधि',
    'Startup & Recovery Confirmation': 'स्टार्टअप एवं रिकवरी पुष्टि',
    'Confirms safe driving conditions for 4 seconds after startup or obstacle recovery.': 'स्टार्टअप या अवरोध हटने के बाद 4 सेकंड तक सुरक्षित ड्राइविंग की पुष्टि करता है।',
    'Controller Calibration': 'कंट्रोलर कैलिब्रेशन',
    'Changes are stored safely and synchronized with the connected vehicle controller.': 'बदलाव सुरक्षित रूप से सहेजे जाते हैं और जुड़े वाहन कंट्रोलर से सिंक होते हैं।',
    'Connection': 'कनेक्शन',
    'SIM Card': 'SIM कार्ड',
    'Signal': 'सिग्नल',
    'Last Alert': 'अंतिम अलर्ट',
    'None': 'कोई नहीं',
    'Vehicle Location & Live Tracking': 'वाहन स्थान एवं लाइव ट्रैकिंग',
    'Real-time vehicle tracking, road context, and live map view': 'रीयल-टाइम वाहन ट्रैकिंग, सड़क विवरण और लाइव मानचित्र दृश्य',
    'Stop Tracking': 'ट्रैकिंग रोकें',
    'Historical Sensor Summary': 'ऐतिहासिक सेंसर सारांश',
    'Aggregated vehicle safety metrics and recorded alerts across the selected timeframe.': 'चयनित समयावधि के लिए समेकित वाहन सुरक्षा आँकड़े और दर्ज अलर्ट।',
    'Today (24h)': 'आज (24 घंटे)',
    'Past 7 Days': 'पिछले 7 दिन',
    'Past 30 Days': 'पिछले 30 दिन',
    'Recorded Readings': 'दर्ज रीडिंग्स',
    'Total logged records': 'कुल लॉग रिकॉर्ड',
    'Offline': 'ऑफ़लाइन',
    'Connecting': 'जुड़ रहा है',
    'Drowsiness Warning': 'झपकी चेतावनी',
    'Alcohol Warning': 'अल्कोहल चेतावनी',
    'Gas Warning': 'गैस चेतावनी',
    'Vibration Warning': 'कंपन चेतावनी',
    'Safe Distance': 'सुरक्षित दूरी',
    'Warning Distance': 'चेतावनी दूरी',
    'Critical Distance': 'गंभीर दूरी',
    'Safe': 'सुरक्षित',
    'Warning': 'चेतावनी',
    'Critical': 'गंभीर',
    'Invalid Data': 'अमान्य डेटा',
    'Stale Data': 'डेटा रुका हुआ',
    'Awaiting Sensor Data': 'सेंसर डेटा की प्रतीक्षा',
    'Requires Configuration': 'कॉन्फ़िगरेशन आवश्यक',
    'Threshold Requires Config': 'सीमा कॉन्फ़िगरेशन आवश्यक',
    'Critical alcohol threshold not configured': 'गंभीर अल्कोहल सीमा कॉन्फ़िगर नहीं है',
    'Critical gas threshold not configured': 'गंभीर गैस सीमा कॉन्फ़िगर नहीं है',
    'Vibration warning threshold not configured': 'कंपन चेतावनी सीमा कॉन्फ़िगर नहीं है',
    'Live Stream': 'लाइव स्ट्रीम',
    'Offline — Waiting for distance sensor': 'ऑफ़लाइन — दूरी सेंसर की प्रतीक्षा',
    'Signal Strength / Level': 'सिग्नल स्तर',
    'Stable Baseline': 'सामान्य स्तर',
    'Alerts & Notifications': 'अलर्ट एवं सूचनाएँ',
    'Priority': 'प्राथमिकता',
    'Alert ID': 'अलर्ट ID',
    'Acknowledge': 'स्वीकार करें',
    'Acknowledged': 'स्वीकृत',
    'Acknowledge All': 'सभी स्वीकार करें',
    'Resolve': 'सुलझाएँ',
    'Resolved': 'सुलझा हुआ',
    'Active Alert': 'सक्रिय अलर्ट',
    'Unresolved': 'असुलझा',
    'Unacknowledged': 'अस्वीकृत',
    'Clear Resolved': 'सुलझे हटाएँ',
    'Clear all resolved safety alerts?': 'क्या सभी सुलझे हुए सुरक्षा अलर्ट हटाएँ?',
    'All Sensors': 'सभी सेंसर',
    'All Statuses': 'सभी स्थितियाँ',
    'SMS Status': 'SMS स्थिति',
    'SMS Pending': 'SMS प्रतीक्षारत',
    'SMS Sent': 'SMS भेजा गया',
    'SMS Delivered': 'SMS वितरित',
    'SMS Failed': 'SMS विफल',
    'Pending': 'प्रतीक्षारत',
    'Sent': 'भेजा गया',
    'Delivered': 'वितरित',
    'Failed': 'विफल',
    'Initial Drowsiness Warning': 'प्रारंभिक झपकी चेतावनी',
    'Critical Active': 'सक्रिय गंभीर',
    'Warning Active': 'सक्रिय चेतावनी',
    'Info': 'सूचना',
    'Mark Read': 'पठित चिह्नित करें',

    // Sensor Health & Diagnostics (Improvement 4)
    'Sensor Diagnostics': 'सेंसर डायग्नोस्टिक्स',
    'Hardware Health Overview': 'हार्डवेयर स्वास्थ्य अवलोकन',
    'Open Diagnostics': 'डायग्नोस्टिक्स खोलें',
    'ONLINE': 'ऑनलाइन',
    'OFFLINE': 'ऑफ़लाइन',
    'STALE': 'डेटा रुका हुआ',
    'INVALID DATA': 'अमान्य डेटा',
    'CONNECTING': 'जुड़ रहा है',
    'NOT CONFIGURED': 'कॉन्फ़िगर नहीं',
    'Online': 'ऑनलाइन',
    'Stale': 'डेटा रुका हुआ',
    'Not Configured': 'कॉन्फ़िगर नहीं',
    'Configured Sensors': 'कॉन्फ़िगर सेंसर',
    'Online Sensors': 'ऑनलाइन सेंसर',
    'Offline Sensors': 'ऑफ़लाइन सेंसर',
    'Stale Sensors': 'रुके हुए सेंसर',
    'Invalid Sensors': 'अमान्य सेंसर',
    'Sensor Availability': 'सेंसर उपलब्धता',
    'Availability': 'उपलब्धता',
    'Last Communication': 'अंतिम संचार',
    'Last Successful Communication': 'अंतिम सफल संचार',
    'No Communication Yet': 'अभी कोई संचार नहीं',
    'Last Received': 'अंतिम प्राप्ति',
    'Last Valid Reading': 'अंतिम मान्य रीडिंग',
    'Data Timeout Status': 'डेटा टाइमआउट स्थिति',
    'Error Count': 'त्रुटि संख्या',
    'Pin Mapping': 'पिन मैपिंग',
    'Troubleshooting Guidance': 'समस्या निवारण मार्गदर्शन',
    'Stale Timeout': 'स्टेल टाइमआउट',
    'Offline Timeout': 'ऑफ़लाइन टाइमआउट',
    'Timeout & Module Configuration': 'टाइमआउट एवं मॉड्यूल कॉन्फ़िगरेशन',
    'Save Diagnostic Settings': 'डायग्नोस्टिक सेटिंग्स सहेजें',
    'Ultrasonic Module Configured': 'अल्ट्रासोनिक मॉड्यूल कॉन्फ़िगर है',
    'IR Sensor': 'IR सेंसर',
    'Eye Blink Sensor': 'आई ब्लिंक सेंसर',
    'MQ-3': 'MQ-3',
    'MQ-135': 'MQ-135',
    'SW-420': 'SW-420',
    'Ultrasonic Sensor': 'अल्ट्रासोनिक सेंसर',
    'Controller USB Connected': 'कंट्रोलर USB जुड़ा है',
    'Controller USB Disconnected': 'कंट्रोलर USB डिस्कनेक्ट है',
    'Awaiting First Packet': 'पहले पैकेट की प्रतीक्षा',
    'Missing From Active Stream': 'सक्रिय स्ट्रीम में अनुपस्थित',
    'Diagnostic Settings Saved': 'डायग्नोस्टिक सेटिंग्स सहेजी गईं',
    'Never': 'कभी नहीं',
    'Voice Alerts': 'आवाज़ अलर्ट',
    'Enable Voice Alerts': 'आवाज़ अलर्ट सक्रिय करें',
    'Test Voice Alert': 'आवाज़ अलर्ट जाँचें',
    'Voice Announcements': 'आवाज़ सूचनाएँ',

    // Redesigned Professional Sidebar & Merged Hub Navigation
    'Analysis': 'विश्लेषण',
    'Dashboard': 'डैशबोर्ड',
    'Return to Dashboard': 'डैशबोर्ड पर लौटें',
    'Live Monitoring': 'लाइव निगरानी',
    'Vehicle Tracking': 'वाहन ट्रैकिंग',
    'Alerts & Event History': 'अलर्ट एवं घटना इतिहास',
    'Analytics & Diagnostics': 'विश्लेषण एवं डायग्नोस्टिक्स',
    'System Management': 'सिस्टम प्रबंधन',
    'Sensor Readings': 'सेंसर रीडिंग्स',
    'Sensor Performance': 'सेंसर प्रदर्शन',
    'System Health': 'सिस्टम स्वास्थ्य',
    'General Settings': 'सामान्य सेटिंग्स',
    'Real-time sensor telemetry, ultrasonic radar, and automatic vehicle safety protection': 'रीयल-टाइम सेंसर टेलीमेट्री, अल्ट्रासोनिक रडार और स्वचालित वाहन सुरक्षा प्रणाली',
    'Sensor trends, diagnostic health monitoring, and live telemetry pipeline': 'सेंसर रुझान, डायग्नोस्टिक स्वास्थ्य निगरानी और लाइव टेलीमेट्री पाइपलाइन',
    'Hardware wiring, operator accounts, threshold calibration, and preferences': 'हार्डवेयर वायरिंग, ऑपरेटर खाते, सीमा कैलिब्रेशन और प्राथमिकताएँ',
    'Live Controller & Data Pipeline Health': 'लाइव कंट्रोलर एवं डेटा पाइपलाइन स्वास्थ्य',
    'Real-time hardware link, stream throughput, and alert channel readiness': 'रीयल-टाइम हार्डवेयर लिंक, स्ट्रीम दर और अलर्ट चैनल तैयारी',
    'Alerting & Cloud Readiness': 'अलर्टिंग एवं क्लाउड तैयारी',
    'Valid Packets': 'मान्य पैकेट्स',
    'Malformed Frames': 'त्रुटिपूर्ण फ़्रेम',
    'Update Rate': 'अपडेट दर',
    'Cloud Sync Status': 'क्लाउड सिंक स्थिति',
    'Account': 'खाता',

    // Ultrasonic HC-SR04 & Smart Recommendations UI
    'Smart Recommendations': 'स्मार्ट सुरक्षा सुझाव',
    'Recommendation History': 'सुझाव इतिहास',
    'Recommendations History': 'सुझाव इतिहास',
    'View All': 'सभी देखें',
    'View All Recommendations': 'सभी सुझाव देखें',
    'Active': 'सक्रिय',
    'Resolved': 'सुलझाया गया',
    'RESOLVED': 'सुलझाया गया',
    'ACTIVE': 'सक्रिय',
    'NORMAL': 'सामान्य',
    'INFO': 'सूचना',
    'Related Sensor': 'संबंधित सेंसर',
    'Suggested Action': 'सुझाया गया कदम',
    'Reason': 'कारण',
    'Resolve': 'सुलझाएँ',
    'Clear Resolved': 'पूर्ण सुझाव साफ़ करें',
    'Front-Facing Ultrasonic Radar': 'फ्रंट-फेसिंग अल्ट्रासोनिक रडार',
    'Forward Detection Cone (HC-SR04)': 'आगे का डिटेक्शन कोण (HC-SR04)',
    'Live Distance': 'लाइव दूरी',
    'Ultrasonic Sensor Status': 'अल्ट्रासोनिक सेंसर स्थिति',
    'Obstacle Detection': 'अवरोध पहचान',
    'Last Reading Timestamp': 'अंतिम रीडिंग समय',
    'Sensor Connection Status': 'सेंसर कनेक्शन स्थिति',
    'NO ECHO / INVALID': 'कोई प्रतिध्वनि नहीं / अमान्य',
    'Obstacle Detected': 'अवरोध पाया गया',
    'No Obstacle': 'कोई अवरोध नहीं',
    '0–30 cm Critical Stop Zone': '0–30 सेमी गंभीर स्टॉप क्षेत्र',
    '31–60 cm Warning Caution Zone': '31–60 सेमी चेतावनी क्षेत्र',
    '> 60 cm Safe Path': '> 60 सेमी सुरक्षित मार्ग',
    'Top Priority Guidance': 'शीर्ष प्राथमिकता मार्गदर्शन',
    'Critical Safety Override Active': 'गंभीर सुरक्षा ओवरराइड सक्रिय',
    'All Active & Past Recommendations': 'सभी सक्रिय एवं पिछले सुझाव',
    'No recommendations recorded yet': 'अभी तक कोई सुझाव दर्ज नहीं हुआ है',
    'ESP32 DevKit V1': 'ESP32 DevKit V1',
    'Wi-Fi Diagnostics & Remote Readiness': 'Wi-Fi डायग्नोस्टिक्स और रिमोट तैयारी',
    'USB Serial Primary': 'USB सीरियल प्राथमिक',
    'Safe Motor Enable': 'सुरक्षित मोटर सक्रियण',
    'Motor Standby': 'मोटर स्टैंडबाय',
    'Disable Motor': 'मोटर बंद करें'
  }
};

const _DYNAMIC_HI_RULES = [
  [/^Vehicle Connected \(([^)]+)\)$/i, (_, p) => `वाहन जुड़ा हुआ है (${p})`],
  [/^Monitoring Active • (.+)$/, (_, c) => `निगरानी सक्रिय • ${c}`],
  [/^Critical Alert — (.+)$/, (_, l) => `गंभीर अलर्ट — ${l}`],
  [/^Attention Required — (.+)$/, (_, l) => `ध्यान आवश्यक — ${l}`],
  [/^Last Update: (.+)$/, (_, ts) => `अंतिम अपडेट: ${ts}`],
  [/^Hi, (.+)$/, (_, n) => `नमस्ते, ${n}`],
  [/^Last (\d+) Days$/, (_, d) => `पिछले ${d} दिन`],
  [/^Registered: (.+)$/, (_, d) => `पंजीकृत: ${d}`],
  [/^Registered (.+)$/, (_, d) => `पंजीकृत ${d}`],
  [/^Operators \((\d+)\)$/, (_, c) => `ऑपरेटर्स (${c})`],
  [/^All \((\d+)\)$/, (_, c) => `सभी (${c})`],
  [/^(\d+) Unread$/, (_, c) => `${c} अपठित`],
  [/^(\d+) of (\d+) Active$/, (_, a, b) => `${b} में से ${a} सक्रिय`],
  [/^Output: (\d+%)$/, (_, p) => `आउटपुट: ${p}`],
  [/^Level: (.+)$/, (_, v) => `स्तर: ${v}`],
  [/^Reading: (.+)$/, (_, v) => `रीडिंग: ${v}`],
  [/^Index: (.+)$/, (_, v) => `सूचकांक: ${v}`],
  [/^(\d+) yrs$/, (_, y) => `${y} वर्ष`],
  [/^Assigned to (.+)$/, (_, holder) => `${holder} को आवंटित`],
  [/^Alert < (.+)$/, (_, v) => `अलर्ट < ${v}`],
  [/^Limit: (.+)$/, (_, v) => `सीमा: ${v}`],
  [/^Speed: (\d+) bps$/, (_, b) => `गति: ${b} bps`],
  [/^Updates Received: (\d+)$/, (_, n) => `प्राप्त अपडेट्स: ${n}`],
  [/^Network: (.+)$/, (_, op) => `नेटवर्क: ${op}`],
  [/^([0-9]+(?:\.[0-9]+)?)s threshold$/, (_, s) => `${s} सेकंड सीमा`],
  [/^Critical Proximity \(< (\d+ cm)\) — Auto Stop Active$/, (_, c) => `गंभीर निकटता (< ${c}) — स्वचालित रोक सक्रिय`],
  [/^Caution Zone \(< (\d+ cm)\)$/, (_, c) => `सावधानी क्षेत्र (< ${c})`],
  [/^Clear Path \(> (\d+ cm)\)$/, (_, c) => `साफ़ रास्ता (> ${c})`],
  [/^Operator ID '([^']+)' already exists\.$/, (_, id) => `ऑपरेटर ID '${id}' पहले से मौजूद है।`],
  [/^Vehicle '([^']+)' is already assigned to active operator ([^.]+)\..*$/, (_, v, holder) => `वाहन '${v}' पहले से सक्रिय ऑपरेटर ${holder} को आवंटित है। पहले उसे बदलें या हटाएँ।`],
  [/^(.+) updated successfully\.$/, (_, n) => `${n} सफलतापूर्वक अपडेट हुआ।`],
  [/^(.+) \((\S+)\) added cleanly\.$/, (_, n, id) => `${n} (${id}) सफलतापूर्वक जोड़ा गया।`],
  [/^(.+) is now active\.$/, (_, n) => `${n} अब सक्रिय है।`],
  [/^(.+) is now inactive\.$/, (_, n) => `${n} अब निष्क्रिय है।`]
];

const createTranslator = (lang = 'en') => {
  const normalized = lang === 'hi' ? 'hi' : 'en';
  return (key, vars) => {
    const strKey = String(key ?? '');
    let template = (normalized === 'hi' && TRANSLATIONS.hi[strKey]) ? TRANSLATIONS.hi[strKey] : strKey;
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach(k => {
        template = template.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(vars[k] ?? ''));
      });
    } else if (normalized === 'hi' && template === strKey) {
      for (const [rx, fn] of _DYNAMIC_HI_RULES) {
        const m = strKey.match(rx);
        if (m) return fn(...m);
      }
    }
    return template;
  };
};

const applyThemeToDocument = (themeMode) => {
  const isDark = themeMode === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'default');
};

// --- WEB AUDIO SYNTHESIZER FOR LIVE BUZZER MIRROR ---
class BuzzerSynth {
  constructor() {
    this.ctx = null;
    this.osc = null;
    this.gain = null;
    this.isPlaying = false;
    this.enabled = false;
    this.volume = 0.15;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
  }

  start() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isPlaying) return;

    try {
      this.osc = this.ctx.createOscillator();
      this.gain = this.ctx.createGain();
      this.osc.type = 'square'; // 2.4 kHz piezo resonance
      this.osc.frequency.setValueAtTime(2400, this.ctx.currentTime);
      this.gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.osc.connect(this.gain);
      this.gain.connect(this.ctx.destination);
      this.osc.start();
      this.isPlaying = true;
    } catch (e) {
      console.warn("Buzzer synth error:", e);
    }
  }

  stop() {
    if (!this.isPlaying) return;
    try {
      if (this.osc) {
        this.osc.stop();
        this.osc.disconnect();
        this.osc = null;
      }
      if (this.gain) {
        this.gain.disconnect();
        this.gain = null;
      }
      this.isPlaying = false;
    } catch (e) {
      console.warn("Buzzer stop error:", e);
    }
  }

  beepTest(durationMs = 250) {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2400, this.ctx.currentTime);
      gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      setTimeout(() => {
        try {
          osc.stop();
          osc.disconnect();
          gain.disconnect();
        } catch (err) { }
      }, durationMs);
    } catch (e) {
      console.warn("Beep test error:", e);
    }
  }

  playTone(freq = 2400, durationMs = 150) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      setTimeout(() => {
        try {
          osc.stop();
          osc.disconnect();
          gain.disconnect();
        } catch (err) { }
      }, durationMs);
    } catch (e) {
      console.warn("Play tone error:", e);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.gain && this.ctx) {
      this.gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  playChime(priority = 'INFO') {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    try {
      const now = this.ctx.currentTime;
      const baseVol = Math.max(0.02, Math.min(0.32, this.volume * 0.28));
      const p = String(priority || 'INFO').toUpperCase();
      const notes = p === 'CRITICAL'
        ? [{ freq: 587.33, delay: 0, dur: 0.18 }, { freq: 783.99, delay: 0.13, dur: 0.26 }]
        : p === 'WARNING'
          ? [{ freq: 523.25, delay: 0, dur: 0.22 }]
          : [{ freq: 523.25, delay: 0, dur: 0.15 }, { freq: 659.25, delay: 0.11, dur: 0.22 }];

      notes.forEach(({ freq, delay, dur }) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(baseVol, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      });
    } catch (e) {
      console.warn("Play chime error:", e);
    }
  }
}

const buzzerAudio = new BuzzerSynth();

// --- USER-FRIENDLY LABEL & ERROR FORMATTERS ---
const formatUserFriendlyError = (raw) => {
  if (!raw) return 'Vehicle controller disconnected. Check the USB connection.';
  const low = String(raw).toLowerCase();
  if (low.includes('already in use') || low.includes('access denied') || low.includes('permission')) {
    return 'Controller USB port is currently in use. Close any other serial app and click Reconnect.';
  }
  if (low.includes('not found') || low.includes('no arduino') || low.includes('expected com') || low.includes('unplugged') || low.includes('does not exist')) {
    return 'Vehicle controller disconnected. Check the USB connection.';
  }
  if (low.includes('failed to reach') || low.includes('empty response') || low.includes('file://') || low.includes('network') || low.includes('fetch')) {
    return 'Desktop monitoring service unavailable. Please restart DriverSafe service.';
  }
  return 'Unable to connect to vehicle controller. Check USB connection and try again.';
};

const formatSafetyConditionLabel = (alert, motorState) => {
  const a = (alert || '').toUpperCase();
  if (motorState === 'STANDBY' || a === 'STANDBY' || a === 'NO_DATA') return 'No Data';
  if (a === 'EYE_CLOSED') return 'Drowsiness Alert';
  if (a === 'OBSTACLE') return 'Obstacle Detected';
  if (a === 'ACCIDENT') return 'Impact Detected';
  if (a === 'ALCOHOL') return 'Alcohol Warning';
  if (a === 'GAS') return 'Air Quality Warning';
  if (a === 'NORMAL' || a === 'ACTIVE') return 'Monitoring Active';
  return 'Attention Required';
};

const formatFriendlyReason = (reason, alert, motorState) => {
  if (motorState === 'STANDBY' || !reason || String(reason).toLowerCase().includes('awaiting')) {
    return 'Waiting for vehicle connection';
  }
  const r = String(reason);
  if (r.includes('EYE_CLOSED') || r.includes('Eye Closure')) return 'Safety stop: Driver drowsiness detected';
  if (r.includes('OBSTACLE') || r.includes('Front Obstacle')) return 'Safety stop: Front obstacle detected';
  if (r.includes('Ultrasonic Emergency')) return 'Safety stop: Close object ahead';
  if (r.includes('ACCIDENT')) return 'Safety stop: Vehicle impact detected';
  if (r.includes('ALCOHOL') || r.includes('Alcohol')) return 'Alert active: Alcohol detected';
  if (r.includes('GAS') || r.includes('Gas')) return 'Alert active: Cabin air quality warning';
  if (r.includes('Normal Driver Blink')) return 'Normal blink detected';
  if (r.includes('Safety Condition: NORMAL') || r.includes('Path Clear')) return 'All clear — safe driving conditions';
  return r.replace(/\(IR Pin [^)]+\)/g, '').replace(/Pin [A-Z0-9]+/g, '').trim();
};

const formatSensorLabel = (name) => {
  const s = String(name || '');
  if (/eye/i.test(s)) return 'Driver Eye Monitoring';
  if (/\bir\b|obstacle/i.test(s)) return 'Object Detection';
  if (/mq-?3|alcohol/i.test(s)) return 'Alcohol Detection';
  if (/mq-?135|gas/i.test(s)) return 'Air Quality Monitoring';
  if (/vib|sw-?420|impact/i.test(s)) return 'Vibration Detection';
  if (/ultra|hc-?sr04/i.test(s)) return 'Obstacle Distance';
  if (/motor|powertrain|l298n/i.test(s)) return 'Drive Motor';
  if (/buzzer|acoustic/i.test(s)) return 'Cabin Alert Buzzer';
  if (/gps|gnss|max-m10s/i.test(s)) return 'Vehicle Location';
  if (/gsm|sim800|sms/i.test(s)) return 'Emergency Cellular Alert';
  return s || 'Safety System';
};

// --- CLIENT-SIDE IMAGE FILE VALIDATION ---
const validateImageFileClient = (file) => {
  if (!file) return "Select an image file.";
  const allowed = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return "Only PNG, JPG, or WebP images are supported.";
  }
  if (file.size > 2 * 1024 * 1024) {
    return "Image must be 2 MB or smaller.";
  }
  return null;
};

// --- SHARED OPERATOR REGISTRATION & VEHICLE ALLOCATION HELPERS ---
const formatRegistrationDate = (raw) => {
  if (!raw) return '—';
  const s = String(raw).trim();
  const parsed = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)
    ? new Date(s.replace(' ', 'T') + 'Z')
    : new Date(s);
  if (Number.isNaN(parsed.getTime())) return s;
  return parsed.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
};

const getOperatorAssignmentMeta = (op) => {
  if (!op || op.status !== 'ACTIVE') {
    return {
      state: 'INACTIVE',
      label: 'Account Inactive',
      detail: op?.assigned_vehicle || 'Account deactivated',
      badgeCls: 'bg-slate-100 text-[#64748B] border-[#E2E8F0]'
    };
  }
  if (op.assigned_vehicle) {
    return {
      state: 'ASSIGNED',
      label: 'Vehicle Assigned',
      detail: op.assigned_vehicle,
      badgeCls: 'bg-emerald-50 text-[#16A34A] border-emerald-200'
    };
  }
  return {
    state: 'AWAITING',
    label: 'Awaiting Vehicle Assignment',
    detail: 'No vehicle assigned yet.',
    badgeCls: 'bg-amber-50 text-[#D97706] border-amber-200'
  };
};

// --- CENTRALIZED SMART COLOR INDICATOR SYSTEM ---
const STATUS_STATES = ['SAFE', 'WARNING', 'CRITICAL', 'OFFLINE', 'CONNECTING'];

const statusColors = {
  SAFE: {
    key: 'SAFE',
    label: 'Safe',
    color: 'Green',
    hex: '#16A34A',
    darkHex: '#22C55E',
    badgeClass: 'ds-status-safe',
    surfaceClass: 'ds-surface-safe',
    iconClass: 'ds-icon-safe',
    dotClass: 'ds-dot-safe',
    textClass: 'ds-text-safe',
    barClass: 'ds-bar-safe',
    borderHex: '#BBF7D0'
  },
  WARNING: {
    key: 'WARNING',
    label: 'Warning',
    color: 'Orange',
    hex: '#EA580C',
    darkHex: '#FB923C',
    badgeClass: 'ds-status-warning',
    surfaceClass: 'ds-surface-warning',
    iconClass: 'ds-icon-warning',
    dotClass: 'ds-dot-warning',
    textClass: 'ds-text-warning',
    barClass: 'ds-bar-warning',
    borderHex: '#FDBA74'
  },
  CRITICAL: {
    key: 'CRITICAL',
    label: 'Critical',
    color: 'Red',
    hex: '#DC2626',
    darkHex: '#F87171',
    badgeClass: 'ds-status-critical',
    surfaceClass: 'ds-surface-critical',
    iconClass: 'ds-icon-critical',
    dotClass: 'ds-dot-critical',
    textClass: 'ds-text-critical',
    barClass: 'ds-bar-critical',
    borderHex: '#FCA5A5'
  },
  OFFLINE: {
    key: 'OFFLINE',
    label: 'Offline',
    color: 'Grey',
    hex: '#64748B',
    darkHex: '#94A3B8',
    badgeClass: 'ds-status-offline',
    surfaceClass: 'ds-surface-offline',
    iconClass: 'ds-icon-offline',
    dotClass: 'ds-dot-offline',
    textClass: 'ds-text-offline',
    barClass: 'ds-bar-offline',
    borderHex: '#CBD5E1'
  },
  CONNECTING: {
    key: 'CONNECTING',
    label: 'Connecting',
    color: 'Blue',
    hex: '#2563EB',
    darkHex: '#60A5FA',
    badgeClass: 'ds-status-connecting',
    surfaceClass: 'ds-surface-connecting',
    iconClass: 'ds-icon-connecting',
    dotClass: 'ds-dot-connecting',
    textClass: 'ds-text-connecting',
    barClass: 'ds-bar-connecting',
    borderHex: '#93C5FD'
  }
};

const _isFiniteNumber = (val) => {
  if (val === null || val === undefined || val === '' || typeof val === 'boolean') return false;
  const n = Number(val);
  return Number.isFinite(n);
};

const _parseAnalog = (val) => {
  if (!_isFiniteNumber(val)) return { valid: false, missing: val === null || val === undefined, value: null };
  const n = Number(val);
  if (n < 0 || n > 1023) return { valid: false, missing: false, value: null };
  return { valid: true, missing: false, value: Math.round(n) };
};

const _parseDistanceCm = (val) => {
  if (!_isFiniteNumber(val)) return { valid: false, missing: val === null || val === undefined, value: null };
  const n = Number(val);
  if (n <= 0 || n > 500) return { valid: false, missing: false, value: null };
  return { valid: true, missing: false, value: n };
};

const _parseBinary = (val) => {
  if (val === null || val === undefined || val === '') return { valid: false, missing: true, value: null };
  if (typeof val === 'boolean') return { valid: true, missing: false, value: val ? 1 : 0 };
  const n = Number(val);
  if (n === 0 || n === 1) return { valid: true, missing: false, value: n };
  return { valid: false, missing: false, value: null };
};

const SENSOR_THRESHOLD_REGISTRY = [
  {
    sensor: 'eye',
    title: 'Driver Eye Monitoring',
    configured: ['eyeBlink (analog threshold)', 'eyeTriggerLess (polarity)', 'eyeClosureMs (prolonged closure duration)'],
    unconfigured: []
  },
  {
    sensor: 'mq3',
    title: 'Alcohol Detection (MQ-3)',
    configured: ['mq3Alcohol (alcohol warning threshold)'],
    unconfigured: ['mq3Critical (separate high-level critical alcohol threshold not configured in firmware/DB)']
  },
  {
    sensor: 'mq135',
    title: 'Air Quality Monitoring (MQ-135)',
    configured: ['mq135Gas (cabin gas warning threshold)'],
    unconfigured: ['mq135Critical (separate high-level critical gas threshold not configured in firmware/DB)']
  },
  {
    sensor: 'vibration',
    title: 'Vibration Detection (SW-420)',
    configured: ['digital impact trigger (D9 HIGH = Critical Impact)'],
    unconfigured: ['vibrationWarn (intermediate shock warning threshold not configured; D9 is binary digital)']
  },
  {
    sensor: 'ultrasonic',
    title: 'Obstacle Distance (HC-SR04)',
    configured: ['ultrasonicWarnCm (warning buffer cm)', 'ultrasonicDangerCm (critical stop cm)'],
    unconfigured: []
  },
  {
    sensor: 'ir',
    title: 'Object Detection (IR)',
    configured: ['irActiveLow (polarity / binary obstacle trigger)'],
    unconfigured: []
  }
];

const _buildStatusResult = (stateKey, extras = {}) => {
  const safeKey = statusColors[stateKey] ? stateKey : 'OFFLINE';
  const palette = statusColors[safeKey];
  return {
    state: safeKey,
    palette,
    label: extras.label || palette.label,
    badgeLabel: extras.badgeLabel || extras.label || palette.label,
    detail: extras.detail || '',
    configRequired: Boolean(extras.configRequired),
    missingThreshold: extras.missingThreshold || null,
    configNote: extras.configNote || ''
  };
};

const evaluateArduinoStatus = (context = {}) => {
  const {
    serialConnected = false,
    serialState = 'DISCONNECTED',
    dataState = 'NO_DATA',
    lastPacketTime = null,
    staleTimeoutMs = 5000,
    now = Date.now()
  } = context;

  const sState = String(serialState || '').toUpperCase();
  const dState = String(dataState || '').toUpperCase();

  if (sState === 'CONNECTING' || sState === 'RECONNECTING') {
    return _buildStatusResult('CONNECTING', {
      label: 'Connecting',
      badgeLabel: 'Connecting',
      detail: 'Establishing USB link'
    });
  }
  if (!serialConnected || sState === 'DISCONNECTED' || sState === 'ERROR' || dState === 'DEVICE_DISCONNECTED') {
    return _buildStatusResult('OFFLINE', {
      label: 'Offline',
      badgeLabel: 'Disconnected',
      detail: sState === 'ERROR' ? 'Connection error' : 'Not Connected'
    });
  }
  const isPacketTimedOut = lastPacketTime !== null && lastPacketTime !== undefined && (now - Number(lastPacketTime) > staleTimeoutMs);
  if (dState === 'STALE' || isPacketTimedOut) {
    return _buildStatusResult('OFFLINE', {
      label: 'Offline',
      badgeLabel: 'Stale Data',
      detail: 'Waiting for Data — Sensor telemetry stalled'
    });
  }
  if (dState === 'NO_DATA' || (dState !== 'LIVE' && !lastPacketTime)) {
    return _buildStatusResult('CONNECTING', {
      label: 'Connecting',
      badgeLabel: 'Awaiting Sensor Data',
      detail: 'Waiting for Data — Controller linked, awaiting sensor packets'
    });
  }
  return _buildStatusResult('SAFE', {
    label: 'Safe',
    badgeLabel: 'Connected',
    detail: 'Monitoring Active'
  });
};

const getSensorStatus = (sensorKey, context = {}) => {
  const key = String(sensorKey || '').toLowerCase().trim();
  const {
    telemetry = {},
    thresholds = {},
    serialConnected = false,
    serialState = 'DISCONNECTED',
    dataState = 'NO_DATA',
    lastPacketTime = null,
    staleTimeoutMs = 5000,
    now = Date.now()
  } = context;

  // 1. Hardware Controller (Arduino) Link Status
  if (key === 'arduino' || key === 'hardware' || key === 'controller') {
    return evaluateArduinoStatus({ serialConnected, serialState, dataState, lastPacketTime, staleTimeoutMs, now });
  }

  // 2. Global Offline / Connecting / Stale Data Guards (NEVER return SAFE when disconnected/connecting/stale)
  const linkEval = evaluateArduinoStatus({ serialConnected, serialState, dataState, lastPacketTime, staleTimeoutMs, now });
  if (linkEval.state === 'CONNECTING') {
    return _buildStatusResult('CONNECTING', {
      label: 'Connecting',
      badgeLabel: 'Connecting',
      detail: linkEval.detail
    });
  }
  if (linkEval.state === 'OFFLINE') {
    return _buildStatusResult('OFFLINE', {
      label: 'Offline',
      badgeLabel: linkEval.badgeLabel === 'Stale Data' ? 'Stale Data' : 'Not Connected',
      detail: linkEval.detail
    });
  }

  // Propagate per-sensor invalid/stale health state cleanly so old values never look SAFE
  const canonHealthKey = ({
    eye: 'eye', eye_blink: 'eye',
    ir: 'ir', obstacle: 'ir',
    mq3: 'mq3', alcohol: 'mq3',
    mq135: 'mq135', gas: 'mq135', air_quality: 'mq135',
    vibration: 'vibration', sw420: 'vibration',
    ultrasonic: 'ultrasonic', distance: 'ultrasonic'
  })[key];
  const chHealth = canonHealthKey ? context?.sensorHealth?.byKey?.[canonHealthKey] : null;
  if (chHealth && (chHealth.healthState === 'INVALID DATA' || chHealth.healthState === 'STALE' || chHealth.healthState === 'NOT CONFIGURED')) {
    return _buildStatusResult('OFFLINE', {
      label: 'Offline',
      badgeLabel: chHealth.healthState === 'INVALID DATA' ? 'Invalid Data' : (chHealth.healthState === 'STALE' ? 'Stale Data' : 'Not Configured'),
      detail: chHealth.timeoutStatus || chHealth.badgeLabel
    });
  }

  const alertUpper = String(telemetry?.alert || '').toUpperCase();

  // 3. Eye Blink Sensor (Normal / Drowsiness Warning / Critical)
  if (key === 'eye' || key === 'eye_blink') {
    const parsed = _parseAnalog(telemetry?.eye_raw);
    if (!parsed.valid) {
      return _buildStatusResult('OFFLINE', {
        label: 'Offline',
        badgeLabel: parsed.missing ? 'No Data' : 'Invalid Data',
        detail: parsed.missing ? 'No Data' : 'Invalid reading'
      });
    }
    if (!_isFiniteNumber(thresholds?.eyeBlink)) {
      return _buildStatusResult('WARNING', {
        label: 'Requires Configuration',
        badgeLabel: 'Threshold Requires Config',
        detail: 'Eye blink threshold is not configured',
        configRequired: true,
        missingThreshold: 'eyeBlink',
        configNote: 'Eye blink threshold not configured'
      });
    }
    const eyeThresh = Number(thresholds.eyeBlink);
    const triggerLess = thresholds.eyeTriggerLess !== false;
    const rawClosed = triggerLess ? (parsed.value < eyeThresh) : (parsed.value > eyeThresh);
    const eyeStateUpper = String(telemetry?.eye_state || '').toUpperCase();
    const closureMs = _isFiniteNumber(telemetry?.eye_closure_ms) ? Number(telemetry.eye_closure_ms) : 0;
    const closureLimit = _isFiniteNumber(thresholds?.eyeClosureMs) ? Number(thresholds.eyeClosureMs) : 2500;

    if (eyeStateUpper === 'PROLONGED CLOSURE' || alertUpper === 'EYE_CLOSED' || (rawClosed && closureMs >= closureLimit)) {
      return _buildStatusResult('CRITICAL', {
        label: 'Critical',
        badgeLabel: 'Critical',
        detail: 'Prolonged drowsiness detected'
      });
    }
    if (rawClosed || eyeStateUpper === 'CLOSED') {
      return _buildStatusResult('WARNING', {
        label: 'Drowsiness Warning',
        badgeLabel: 'Drowsiness Warning',
        detail: 'Eyes Closed'
      });
    }
    return _buildStatusResult('SAFE', {
      label: 'Normal',
      badgeLabel: 'Normal',
      detail: 'Eyes Open'
    });
  }

  // 4. MQ-3 Alcohol Sensor (Safe / Alcohol Warning / Critical [requires config if unset])
  if (key === 'mq3' || key === 'alcohol') {
    const parsed = _parseAnalog(telemetry?.mq3_raw);
    if (!parsed.valid) {
      return _buildStatusResult('OFFLINE', {
        label: 'Offline',
        badgeLabel: parsed.missing ? 'No Data' : 'Invalid Data',
        detail: parsed.missing ? 'No Data' : 'Invalid reading'
      });
    }
    if (!_isFiniteNumber(thresholds?.mq3Alcohol)) {
      return _buildStatusResult('WARNING', {
        label: 'Requires Configuration',
        badgeLabel: 'Threshold Requires Config',
        detail: 'MQ-3 alcohol threshold not configured',
        configRequired: true,
        missingThreshold: 'mq3Alcohol',
        configNote: 'MQ-3 threshold not configured'
      });
    }
    const warnThresh = Number(thresholds.mq3Alcohol);
    const hasCritThresh = _isFiniteNumber(thresholds?.mq3Critical);
    const critThresh = hasCritThresh ? Number(thresholds.mq3Critical) : null;

    if (hasCritThresh && parsed.value >= critThresh) {
      return _buildStatusResult('CRITICAL', {
        label: 'Critical',
        badgeLabel: 'Critical',
        detail: 'Critical alcohol concentration'
      });
    }
    if (parsed.value >= warnThresh) {
      return _buildStatusResult('WARNING', {
        label: 'Alcohol Warning',
        badgeLabel: 'Alcohol Warning',
        detail: 'Alcohol Detected',
        configRequired: !hasCritThresh,
        missingThreshold: hasCritThresh ? null : 'mq3Critical',
        configNote: hasCritThresh ? '' : 'Critical alcohol threshold not configured'
      });
    }
    return _buildStatusResult('SAFE', {
      label: 'Safe',
      badgeLabel: 'Safe',
      detail: 'Normal',
      configRequired: !hasCritThresh,
      missingThreshold: hasCritThresh ? null : 'mq3Critical',
      configNote: hasCritThresh ? '' : 'Critical alcohol threshold not configured'
    });
  }

  // 5. MQ-135 Air Quality Sensor (Safe / Gas Warning / Critical [requires config if unset])
  if (key === 'mq135' || key === 'gas' || key === 'air_quality') {
    const parsed = _parseAnalog(telemetry?.mq135_raw);
    if (!parsed.valid) {
      return _buildStatusResult('OFFLINE', {
        label: 'Offline',
        badgeLabel: parsed.missing ? 'No Data' : 'Invalid Data',
        detail: parsed.missing ? 'No Data' : 'Invalid reading'
      });
    }
    if (!_isFiniteNumber(thresholds?.mq135Gas)) {
      return _buildStatusResult('WARNING', {
        label: 'Requires Configuration',
        badgeLabel: 'Threshold Requires Config',
        detail: 'MQ-135 gas threshold not configured',
        configRequired: true,
        missingThreshold: 'mq135Gas',
        configNote: 'MQ-135 threshold not configured'
      });
    }
    const warnThresh = Number(thresholds.mq135Gas);
    const hasCritThresh = _isFiniteNumber(thresholds?.mq135Critical);
    const critThresh = hasCritThresh ? Number(thresholds.mq135Critical) : null;

    if (hasCritThresh && parsed.value >= critThresh) {
      return _buildStatusResult('CRITICAL', {
        label: 'Critical',
        badgeLabel: 'Critical',
        detail: 'Critical cabin gas hazard'
      });
    }
    if (parsed.value >= warnThresh) {
      return _buildStatusResult('WARNING', {
        label: 'Gas Warning',
        badgeLabel: 'Gas Warning',
        detail: 'Poor Air Quality',
        configRequired: !hasCritThresh,
        missingThreshold: hasCritThresh ? null : 'mq135Critical',
        configNote: hasCritThresh ? '' : 'Critical gas threshold not configured'
      });
    }
    return _buildStatusResult('SAFE', {
      label: 'Safe',
      badgeLabel: 'Safe',
      detail: 'Clean Air',
      configRequired: !hasCritThresh,
      missingThreshold: hasCritThresh ? null : 'mq135Critical',
      configNote: hasCritThresh ? '' : 'Critical gas threshold not configured'
    });
  }

  // 6. SW-420 Vibration Sensor (Normal / Vibration Warning [requires config] / Critical)
  if (key === 'vibration' || key === 'sw420') {
    const rawCandidate = telemetry?.vibration_raw ?? telemetry?.vibration?.raw ?? null;
    const parsed = _parseBinary(rawCandidate);
    const hasWarnThresh = _isFiniteNumber(thresholds?.vibrationWarn);

    if (!parsed.valid) {
      // Check if an optional analog vibration reading with explicit configured thresholds was passed
      const analogParsed = _parseAnalog(rawCandidate);
      if (analogParsed.valid && _isFiniteNumber(thresholds?.vibrationCrit)) {
        if (analogParsed.value >= Number(thresholds.vibrationCrit)) {
          return _buildStatusResult('CRITICAL', { label: 'Critical', badgeLabel: 'Critical', detail: 'Impact Detected' });
        }
        if (hasWarnThresh && analogParsed.value >= Number(thresholds.vibrationWarn)) {
          return _buildStatusResult('WARNING', { label: 'Vibration Warning', badgeLabel: 'Vibration Warning', detail: 'Elevated vibration' });
        }
        return _buildStatusResult('SAFE', {
          label: 'Normal',
          badgeLabel: 'Normal',
          detail: 'Stable',
          configRequired: !hasWarnThresh,
          missingThreshold: hasWarnThresh ? null : 'vibrationWarn',
          configNote: hasWarnThresh ? '' : 'Vibration warning threshold not configured'
        });
      }
      return _buildStatusResult('OFFLINE', {
        label: 'Offline',
        badgeLabel: parsed.missing ? 'No Data' : 'Invalid Data',
        detail: parsed.missing ? 'No Data' : 'Invalid reading'
      });
    }
    if (parsed.value === 1 || alertUpper === 'ACCIDENT' || telemetry?.vibration?.triggered === true) {
      return _buildStatusResult('CRITICAL', {
        label: 'Critical',
        badgeLabel: 'Critical',
        detail: 'Impact Detected'
      });
    }
    return _buildStatusResult('SAFE', {
      label: 'Normal',
      badgeLabel: 'Normal',
      detail: 'Stable',
      configRequired: !hasWarnThresh,
      missingThreshold: hasWarnThresh ? null : 'vibrationWarn',
      configNote: hasWarnThresh ? '' : 'Vibration warning threshold not configured'
    });
  }

  // 7. Ultrasonic Sensor (Safe Distance / Warning Distance / Critical Distance / NO ECHO)
  if (key === 'ultrasonic' || key === 'distance') {
    const us = telemetry?.ultrasonic || {};
    const rawStatus = String(us.status || telemetry?.ultrasonic_status || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
    const rawDistVal = us.distance_cm !== undefined ? us.distance_cm : telemetry?.ultrasonic_distance;
    const isExplicitOffline = ['OFFLINE', 'DISCONNECTED', 'NOT_CONNECTED', 'NOT_CONFIGURED'].includes(rawStatus);
    const isNoEcho = Boolean(
      us.no_echo || telemetry?.ultrasonic_no_echo ||
      ['NO_ECHO', 'NOECHO', 'OUT_OF_RANGE', 'OUTOFRANGE', 'TIMEOUT', 'MAX_RANGE', 'NO_TARGET', 'INVALID', 'INVALID_RANGE', 'BAD_ECHO', 'ERROR'].includes(rawStatus)
    );
    const allowZeroDist = Boolean(
      ['CRITICAL', 'DANGER', 'WARNING', 'WARN', 'SAFE'].includes(rawStatus) ||
      us.obstacle === true || telemetry?.ultrasonic_obstacle === true
    );
    const parsed = (allowZeroDist && Number(rawDistVal) === 0 && typeof rawDistVal !== 'boolean' && rawDistVal !== null && rawDistVal !== '')
      ? { valid: true, value: 0, missing: false }
      : _parseDistanceCm(rawDistVal);
    const isChannelConnected = Boolean(
      !isExplicitOffline && (us.connected || us.connection_status === 'ONLINE' || isNoEcho || parsed.valid)
    );

    if (isExplicitOffline || (!isChannelConnected && !isNoEcho && !parsed.valid)) {
      return {
        ..._buildStatusResult('OFFLINE', {
          label: 'Offline',
          badgeLabel: 'Not Connected',
          detail: 'Distance sensor not attached or standby'
        }),
        connectionStatus: 'OFFLINE',
        noEcho: false
      };
    }
    if (isNoEcho || (isChannelConnected && !parsed.valid)) {
      return {
        ..._buildStatusResult('OFFLINE', {
          label: 'NO ECHO / INVALID',
          badgeLabel: 'NO ECHO / INVALID',
          detail: isNoEcho ? 'No echo received or out of range' : 'Invalid ultrasonic reading'
        }),
        connectionStatus: isChannelConnected ? 'ONLINE' : 'OFFLINE',
        noEcho: true
      };
    }
    if (!_isFiniteNumber(thresholds?.ultrasonicDangerCm) || !_isFiniteNumber(thresholds?.ultrasonicWarnCm)) {
      return {
        ..._buildStatusResult('WARNING', {
          label: 'Requires Configuration',
          badgeLabel: 'Threshold Requires Config',
          detail: 'Ultrasonic thresholds not configured',
          configRequired: true,
          missingThreshold: !_isFiniteNumber(thresholds?.ultrasonicDangerCm) ? 'ultrasonicDangerCm' : 'ultrasonicWarnCm',
          configNote: 'Ultrasonic threshold not configured'
        }),
        connectionStatus: 'ONLINE',
        noEcho: false
      };
    }
    const dangerCm = Number(thresholds.ultrasonicDangerCm);
    const warnCm = Number(thresholds.ultrasonicWarnCm);
    if (parsed.value <= dangerCm) {
      return {
        ..._buildStatusResult('CRITICAL', {
          label: 'Critical Distance',
          badgeLabel: 'CRITICAL',
          detail: 'Obstacle Very Close — Stop Vehicle'
        }),
        connectionStatus: 'ONLINE',
        noEcho: false
      };
    }
    if (parsed.value <= warnCm) {
      return {
        ..._buildStatusResult('WARNING', {
          label: 'Warning Distance',
          badgeLabel: 'WARNING',
          detail: 'Obstacle Ahead — Reduce Speed'
        }),
        connectionStatus: 'ONLINE',
        noEcho: false
      };
    }
    return {
      ..._buildStatusResult('SAFE', {
        label: 'Safe Distance',
        badgeLabel: 'SAFE',
        detail: 'Clear Path'
      }),
      connectionStatus: 'ONLINE',
      noEcho: false
    };
  }

  // 8. IR Sensor (Object Detected / Clear)
  if (key === 'ir' || key === 'obstacle') {
    const parsed = _parseBinary(telemetry?.ir_obstacle);
    if (!parsed.valid) {
      return _buildStatusResult('OFFLINE', {
        label: 'Offline',
        badgeLabel: parsed.missing ? 'No Data' : 'Invalid Data',
        detail: parsed.missing ? 'No Data' : 'Invalid reading'
      });
    }
    if (parsed.value === 1) {
      return _buildStatusResult('CRITICAL', {
        label: 'Object Detected',
        badgeLabel: 'Object Detected',
        detail: 'Obstacle Ahead'
      });
    }
    return _buildStatusResult('SAFE', {
      label: 'Clear',
      badgeLabel: 'Clear',
      detail: 'Path Clear'
    });
  }

  // 9. Drive Motor Actuator
  if (key === 'motor' || key === 'drive_motor') {
    const mState = String(telemetry?.motor_state || '').toUpperCase();
    if (!mState || mState === 'STANDBY' || mState === 'NO DATA') {
      return _buildStatusResult('OFFLINE', { label: 'Offline', badgeLabel: 'Standby', detail: 'Standby' });
    }
    if (mState === 'STOPPED') {
      return _buildStatusResult('CRITICAL', { label: 'Stopped', badgeLabel: 'Stopped', detail: 'Safety stop engaged' });
    }
    if (mState === 'REDUCED') {
      return _buildStatusResult('WARNING', { label: 'Reduced', badgeLabel: 'Reduced', detail: 'Speed reduced' });
    }
    if (mState === 'RUNNING') {
      const buzzerOn = telemetry?.buzzer === 1 || telemetry?.buzzer === true;
      return buzzerOn
        ? _buildStatusResult('WARNING', { label: 'Warning', badgeLabel: 'Running (Alert)', detail: 'Alert active' })
        : _buildStatusResult('SAFE', { label: 'Running', badgeLabel: 'Running', detail: 'Monitoring active' });
    }
    return _buildStatusResult('OFFLINE', { label: 'Offline', badgeLabel: 'No Data' });
  }

  // 10. Cabin Buzzer Actuator
  if (key === 'buzzer') {
    const parsed = _parseBinary(telemetry?.buzzer);
    if (!parsed.valid) {
      return _buildStatusResult('OFFLINE', { label: 'Offline', badgeLabel: 'No Data' });
    }
    if (parsed.value === 1) {
      const isCritAlert = ['EYE_CLOSED', 'OBSTACLE', 'ACCIDENT'].includes(alertUpper);
      return _buildStatusResult(isCritAlert ? 'CRITICAL' : 'WARNING', {
        label: 'Active',
        badgeLabel: 'Active',
        detail: 'Audible Alarm Active'
      });
    }
    return _buildStatusResult('SAFE', { label: 'Silent', badgeLabel: 'Silent — Normal', detail: 'Silent' });
  }

  // 11. Aggregate System Safety Summary ('overall' / 'system')
  if (key === 'overall' || key === 'system') {
    return getOverallSafetyStatus(context);
  }

  return _buildStatusResult('OFFLINE', { label: 'Offline', badgeLabel: 'Offline' });
};

const getOverallSafetyStatus = (context = {}) => {
  const linkEval = evaluateArduinoStatus(context);
  if (linkEval.state === 'CONNECTING' || linkEval.state === 'OFFLINE') {
    return linkEval;
  }
  const sensorKeys = ['eye', 'ir', 'mq3', 'mq135', 'vibration'];
  if (context?.telemetry?.ultrasonic?.connected) {
    sensorKeys.push('ultrasonic');
  }
  const evaluations = sensorKeys.map(k => getSensorStatus(k, context));
  const validOnline = evaluations.filter(e => e.state !== 'OFFLINE' && e.state !== 'CONNECTING');
  if (validOnline.length === 0) {
    return _buildStatusResult('OFFLINE', {
      label: 'Offline',
      badgeLabel: 'No Data',
      detail: 'No valid sensor telemetry received'
    });
  }
  const crit = validOnline.find(e => e.state === 'CRITICAL');
  if (crit) {
    return _buildStatusResult('CRITICAL', {
      label: 'Critical',
      badgeLabel: crit.badgeLabel,
      detail: crit.detail || 'Critical hazard detected'
    });
  }
  const warn = validOnline.find(e => e.state === 'WARNING');
  if (warn) {
    return _buildStatusResult('WARNING', {
      label: 'Warning',
      badgeLabel: warn.badgeLabel,
      detail: warn.detail || 'Attention Required'
    });
  }
  return _buildStatusResult('SAFE', {
    label: 'Safe',
    badgeLabel: 'Safe',
    detail: 'All clear — safe driving conditions'
  });
};

// --- LIVE DATA ANIMATION & BOUNDED TELEMETRY BUFFER HELPERS ---
const HISTORY_MAX_SAMPLES = 30;

const appendBoundedSample = (prevArr, rawVal, maxLen = HISTORY_MAX_SAMPLES) => {
  const base = Array.isArray(prevArr) ? prevArr : [];
  if (rawVal === null || rawVal === undefined || rawVal === '' || typeof rawVal === 'boolean') {
    return base;
  }
  const num = Number(rawVal);
  if (!Number.isFinite(num)) {
    return base;
  }
  const limit = Math.max(1, Number(maxLen) || HISTORY_MAX_SAMPLES);
  const startIdx = base.length >= limit ? base.length - (limit - 1) : 0;
  return [...base.slice(startIdx), num];
};

const computeNormalizedPercent = (rawVal, maxVal = 1023) => {
  if (!_isFiniteNumber(rawVal) || !_isFiniteNumber(maxVal) || Number(maxVal) <= 0) {
    return null;
  }
  const pct = (Number(rawVal) / Number(maxVal)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
};

const buildPacketSignature = (packet) => {
  if (!packet || typeof packet !== 'object') return '';
  const s = (packet.sensors && typeof packet.sensors === 'object') ? packet.sensors : {};
  const parts = [
    packet.timestamp ?? '',
    packet.uptimeMs ?? packet.uptime_ms ?? '',
    s.eye?.raw ?? packet.eye_value ?? packet.eye_raw ?? packet.eyeRaw ?? '',
    s.ir?.raw ?? packet.ir_obstacle ?? packet.ir_raw ?? '',
    s.mq3?.raw ?? packet.alcohol_value ?? packet.mq3_raw ?? packet.mq3Raw ?? '',
    s.mq135?.raw ?? packet.gas_value ?? packet.mq135_raw ?? packet.mq135Raw ?? '',
    s.vibration?.raw ?? packet.vibration_raw ?? packet.vibrationRaw ?? '',
    packet.ultrasonic?.distance_cm ?? packet.ultrasonic_distance ?? '',
    packet.motor?.speed ?? packet.motor_speed ?? '',
    packet.alert ?? packet.system_status ?? ''
  ];
  return parts.join('|');
};

const isReducedMotionPreferred = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {
    return false;
  }
};

// --- INTELLIGENT ALERT PRIORITY, DEDUPLICATION & SMS DELIVERY ENGINE ---
const ALERT_PRIORITY_ORDER = {
  CRITICAL: 0,
  WARNING: 1,
  INFO: 2
};

const classifyAlertPriority = ({ priority = '', sensor = '', state = '', severity = '', event = '', title = '', alert = '' } = {}) => {
  const prioUp = String(priority || '').toUpperCase().trim();
  if (prioUp === 'CRITICAL' || prioUp === 'WARNING' || prioUp === 'INFO') {
    return prioUp;
  }
  const sevUp = String(severity || '').toUpperCase().trim();
  const stateUp = String(state || '').toUpperCase().trim();
  const evText = `${event || ''} ${title || ''} ${alert || ''}`.toUpperCase().trim();
  const senUp = String(sensor || '').toUpperCase().trim();

  if (sevUp === 'RECOVERY' || evText.includes('RESTORED') || evText.includes('CLEARED') || evText.includes('NORMAL')) {
    return 'INFO';
  }
  if (sevUp === 'INFO') {
    return 'INFO';
  }
  if (sevUp === 'CRITICAL' || stateUp === 'CRITICAL') {
    return 'CRITICAL';
  }
  if (
    evText.includes('ACCIDENT') ||
    evText.includes('IMPACT') ||
    evText.includes('PROLONGED') ||
    evText.includes('EYE_CLOSED') ||
    evText.includes('OBSTACLE') ||
    evText.includes('EMERGENCY STOP') ||
    evText.includes('CLOSE OBSTACLE') ||
    evText.includes('CRITICAL')
  ) {
    if (evText.includes('CAUTION') && sevUp !== 'CRITICAL' && stateUp !== 'CRITICAL') {
      return 'WARNING';
    }
    return 'CRITICAL';
  }
  if (
    sevUp === 'WARN' ||
    sevUp === 'WARNING' ||
    stateUp === 'WARNING' ||
    evText.includes('WARNING') ||
    evText.includes('CAUTION') ||
    evText.includes('ALCOHOL') ||
    evText.includes('GAS') ||
    evText.includes('DROWSINESS')
  ) {
    return 'WARNING';
  }
  if (senUp.includes('SYSTEM') || senUp.includes('SMS') || senUp.includes('CONTROLLER') || senUp.includes('TRIP')) {
    return 'INFO';
  }
  return 'INFO';
};

const compareAlertsByPriority = (a, b) => {
  const resA = a?.resolved ? 1 : 0;
  const resB = b?.resolved ? 1 : 0;
  if (resA !== resB) return resA - resB;

  const pA = ALERT_PRIORITY_ORDER[classifyAlertPriority(a)] ?? 2;
  const pB = ALERT_PRIORITY_ORDER[classifyAlertPriority(b)] ?? 2;
  if (pA !== pB) return pA - pB;

  const tA = String(a?.dateStr || a?.timestamp || '');
  const tB = String(b?.dateStr || b?.timestamp || '');
  if (tA !== tB) return tB.localeCompare(tA);

  const idA = Number(a?.id) || 0;
  const idB = Number(b?.id) || 0;
  return idB - idA;
};

const sortAlertsByPriority = (alertsList) => {
  if (!Array.isArray(alertsList)) return [];
  return [...alertsList].sort(compareAlertsByPriority);
};

const normalizeAlertRecord = (raw = {}) => {
  const priority = raw.priority && ALERT_PRIORITY_ORDER[String(raw.priority).toUpperCase()] !== undefined
    ? String(raw.priority).toUpperCase()
    : classifyAlertPriority(raw);
  const id = raw.id ?? raw.alert_id ?? Date.now();
  const alertUid = raw.alertUid || raw.alert_uid || `ALRT-${String(id).replace(/\D/g, '').slice(-6).padStart(6, '0')}`;
  const title = raw.title || raw.event || raw.event_name || 'Safety Event';
  const description = raw.description || raw.triggerReason || raw.trigger_reason || raw.message || '';
  return {
    ...raw,
    id,
    alertUid,
    priority,
    severity: raw.severity || (priority === 'WARNING' ? 'WARN' : priority),
    sensor: raw.sensor || 'System',
    title,
    event: raw.event || title,
    description,
    message: raw.message || description,
    triggerReason: raw.triggerReason || raw.trigger_reason || description,
    timestamp: raw.timestamp || raw.dateStr || new Date().toLocaleTimeString(),
    acknowledged: Boolean(raw.acknowledged),
    resolved: Boolean(raw.resolved),
    activeKey: raw.activeKey || raw.active_key || null,
    smsStatus: mapSmsDeliveryUiState(raw.smsStatus || raw.sms_status || 'NOT_REQUIRED'),
    smsEventId: raw.smsEventId || raw.sms_event_id || null,
    read: raw.read !== undefined ? Boolean(raw.read) : Boolean(raw.acknowledged || raw.resolved)
  };
};

const shouldEmitTransitionAlert = (activeAlertsMap, { activeKey, priority = 'INFO' } = {}) => {
  if (!activeKey) {
    return { emit: true, duplicate: false };
  }
  const map = activeAlertsMap && typeof activeAlertsMap === 'object' ? activeAlertsMap : {};
  const existing = map[activeKey];
  if (existing && !existing.resolved) {
    const existingRank = ALERT_PRIORITY_ORDER[existing.priority] ?? 2;
    const nextRank = ALERT_PRIORITY_ORDER[priority] ?? 2;
    if (nextRank >= existingRank) {
      return { emit: false, duplicate: true, existing };
    }
  }
  return { emit: true, duplicate: false };
};

const mapSmsDeliveryUiState = (rawStatus) => {
  const st = String(rawStatus || '').toUpperCase().trim();
  if (st === 'DELIVERED') return 'DELIVERED';
  if (st === 'SUBMITTED_TO_NETWORK' || st === 'PROVIDER_ACCEPTED' || st === 'SENT') return 'SENT';
  if (st === 'QUEUED' || st === 'SENDING' || st === 'PENDING' || st === 'FALLBACK_ATTEMPTED' || st === 'RETRYING') return 'PENDING';
  if (st === 'FAILED' || st === 'ERROR') return 'FAILED';
  return 'NOT_REQUIRED';
};

const getSmsStatusBadgeMeta = (rawStatus) => {
  const key = mapSmsDeliveryUiState(rawStatus);
  if (key === 'DELIVERED') return { key, label: 'SMS Delivered', state: 'SAFE' };
  if (key === 'SENT') return { key, label: 'SMS Sent', state: 'SAFE' };
  if (key === 'PENDING') return { key, label: 'SMS Pending', state: 'CONNECTING' };
  if (key === 'FAILED') return { key, label: 'SMS Failed', state: 'CRITICAL' };
  return { key: 'NOT_REQUIRED', label: 'None', state: 'OFFLINE' };
};

// --- SENSOR HEALTH MONITORING, TIMEOUT DETECTION & DIAGNOSTICS ENGINE ---
const SENSOR_HEALTH_STATES = {
  ONLINE: 'ONLINE',
  OFFLINE: 'OFFLINE',
  STALE: 'STALE',
  INVALID_DATA: 'INVALID DATA',
  CONNECTING: 'CONNECTING',
  NOT_CONFIGURED: 'NOT CONFIGURED'
};

const HEALTH_STATE_COLOR_MAP = {
  ONLINE: { colorKey: 'SAFE', label: 'ONLINE', badgeLabel: 'Online' },
  OFFLINE: { colorKey: 'OFFLINE', label: 'OFFLINE', badgeLabel: 'Offline' },
  STALE: { colorKey: 'WARNING', label: 'STALE', badgeLabel: 'Stale' },
  'INVALID DATA': { colorKey: 'CRITICAL', label: 'INVALID DATA', badgeLabel: 'Invalid Data' },
  CONNECTING: { colorKey: 'CONNECTING', label: 'CONNECTING', badgeLabel: 'Connecting' },
  'NOT CONFIGURED': { colorKey: 'OFFLINE', label: 'NOT CONFIGURED', badgeLabel: 'Not Configured' }
};

// Verified against smart_driver_firmware.ino (no invented pin mappings)
const SENSOR_HEALTH_DEFINITIONS = [
  {
    key: 'ir',
    name: 'IR Sensor',
    displayName: 'Object Detection (IR Sensor)',
    alertSensorName: 'Object Detection',
    pin: 'D8',
    signalType: 'Digital In (Active-LOW)',
    unit: '',
    validDomain: '0 or 1',
    defaultConfigured: true
  },
  {
    key: 'eye',
    name: 'Eye Blink Sensor',
    displayName: 'Driver Eye Monitoring (Eye Blink)',
    alertSensorName: 'Driver Eye Monitoring',
    pin: 'A0',
    signalType: 'Analog ADC',
    unit: 'ADC',
    validDomain: '0 – 1023',
    defaultConfigured: true
  },
  {
    key: 'mq3',
    name: 'MQ-3',
    displayName: 'Alcohol Detection (MQ-3)',
    alertSensorName: 'Alcohol Detection',
    pin: 'A1',
    signalType: 'Analog ADC',
    unit: 'ADC',
    validDomain: '0 – 1023',
    defaultConfigured: true
  },
  {
    key: 'mq135',
    name: 'MQ-135',
    displayName: 'Air Quality (MQ-135)',
    alertSensorName: 'Air Quality Monitoring',
    pin: 'A2',
    signalType: 'Analog ADC',
    unit: 'ADC',
    validDomain: '0 – 1023',
    defaultConfigured: true
  },
  {
    key: 'vibration',
    name: 'SW-420',
    displayName: 'Vibration Detection (SW-420)',
    alertSensorName: 'Vibration Detection',
    pin: 'D9',
    signalType: 'Digital In (Active-HIGH)',
    unit: '',
    validDomain: '0 or 1',
    defaultConfigured: true
  },
  {
    key: 'ultrasonic',
    name: 'Ultrasonic Sensor',
    displayName: 'Obstacle Distance (HC-SR04)',
    alertSensorName: 'Obstacle Distance',
    pin: 'D11 / D12',
    signalType: 'Distance Echo (Optional)',
    unit: 'cm',
    validDomain: '(0, 500] cm',
    defaultConfigured: false
  }
];

const validateSensorChannelValue = (sensorKey, rawVal, options = {}) => {
  const key = String(sensorKey || '').toLowerCase().trim();
  if (rawVal === null || rawVal === undefined) {
    return { valid: false, missing: true, invalid: false, value: null, isZero: false, reason: 'Missing / null reading' };
  }
  if (typeof rawVal === 'string' && !rawVal.trim()) {
    return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: 'Empty non-numeric reading' };
  }

  if (key === 'eye' || key === 'mq3' || key === 'mq135') {
    if (typeof rawVal === 'boolean') {
      return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: 'Invalid boolean for analog ADC' };
    }
    const maxAdc = Number.isFinite(Number(options.maxAdc)) && Number(options.maxAdc) > 0 ? Number(options.maxAdc) : 1023;
    const n = Number(rawVal);
    if (!Number.isFinite(n)) {
      return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: Number.isNaN(n) ? 'NaN reading' : `Non-numeric reading (${String(rawVal)})` };
    }
    if (n < 0 || n > maxAdc) {
      return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: `Out-of-range ADC reading (${n}; expected 0–${maxAdc})` };
    }
    const iv = Math.round(n);
    return { valid: true, missing: false, invalid: false, value: iv, isZero: iv === 0, reason: null };
  }

  if (key === 'ir' || key === 'vibration' || key === 'sw420') {
    if (typeof rawVal === 'boolean') {
      const bv = rawVal ? 1 : 0;
      return { valid: true, missing: false, invalid: false, value: bv, isZero: bv === 0, reason: null };
    }
    const n = Number(rawVal);
    if (!Number.isFinite(n)) {
      return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: `Non-binary sensor value (${String(rawVal)})` };
    }
    if (n === 0 || n === 1) {
      return { valid: true, missing: false, invalid: false, value: n, isZero: n === 0, reason: null };
    }
    return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: `Invalid binary state (${n}; expected 0 or 1)` };
  }

  if (key === 'ultrasonic' || key === 'distance') {
    if (options.noEcho === true) {
      return { valid: false, missing: false, invalid: false, noEcho: true, value: null, isZero: false, reason: 'No echo / out of range' };
    }
    if (options.connected === false) {
      return { valid: false, missing: true, invalid: false, value: null, isZero: false, reason: 'Ultrasonic module not connected' };
    }
    if (typeof rawVal === 'boolean') {
      return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: 'Invalid boolean distance' };
    }
    const n = Number(rawVal);
    if (!Number.isFinite(n)) {
      return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: `Non-numeric ultrasonic distance (${String(rawVal)})` };
    }
    if ((options.allowZero ? n < 0 : n <= 0) || n > 500) {
      return { valid: false, missing: false, invalid: true, value: null, isZero: false, reason: `Invalid ultrasonic distance (${n} cm; expected (0, 500])` };
    }
    const rounded = Math.round(n * 100) / 100;
    return { valid: true, missing: false, invalid: false, value: rounded, isZero: rounded === 0, reason: null };
  }

  return { valid: false, missing: true, invalid: false, value: null, isZero: false, reason: 'Unknown sensor key' };
};

const _extractRawChannelCandidate = (key, telemetry = {}, rawInputs = null) => {
  const ri = rawInputs && typeof rawInputs === 'object' ? rawInputs : {};
  const t = telemetry && typeof telemetry === 'object' ? telemetry : {};
  if (key === 'eye') {
    if ('eye_raw' in ri) return ri.eye_raw;
    return t.eye_raw ?? t.eyeRaw ?? t.eye_value;
  }
  if (key === 'ir') {
    if ('ir_obstacle' in ri) return ri.ir_obstacle;
    return t.ir_obstacle ?? t.irObstacle ?? t.ir_raw;
  }
  if (key === 'mq3') {
    if ('mq3_raw' in ri) return ri.mq3_raw;
    return t.mq3_raw ?? t.mq3Raw ?? t.alcohol_value;
  }
  if (key === 'mq135') {
    if ('mq135_raw' in ri) return ri.mq135_raw;
    return t.mq135_raw ?? t.mq135Raw ?? t.gas_value;
  }
  if (key === 'vibration') {
    if ('vibration_raw' in ri) return ri.vibration_raw;
    return t.vibration_raw ?? t.vibration?.raw;
  }
  if (key === 'ultrasonic') {
    if ('ultrasonic_distance' in ri) return ri.ultrasonic_distance;
    return t.ultrasonic?.distance_cm ?? t.ultrasonic_distance;
  }
  return undefined;
};

const _buildTroubleshootingHint = (def, healthState, { controllerConnected, errorReason, isConfigured }) => {
  if (!isConfigured || healthState === 'NOT CONFIGURED') {
    return `Optional channel (${def.pin}) not enabled. Connect hardware or enable in Diagnostics Settings when installed.`;
  }
  if (healthState === 'CONNECTING') {
    return `USB link active; waiting for initial telemetry frames from pin ${def.pin}.`;
  }
  if (healthState === 'OFFLINE') {
    if (!controllerConnected) {
      return `Reconnect Arduino UNO R3 USB cable and select the COM port to restore pin ${def.pin} telemetry.`;
    }
    return `Controller connected, but ${def.name} (${def.pin}) stopped reporting. Check 5V/GND/signal wiring on pin ${def.pin}.`;
  }
  if (healthState === 'STALE') {
    return `No updated valid samples received from ${def.name} (${def.pin}) within stale timeout. Check sensor connection and 350ms serial cadence.`;
  }
  if (healthState === 'INVALID DATA') {
    return `${errorReason || 'Malformed reading received.'} Verify common ground, sensor pull-up/supply voltage, and 115200 baud serial integrity on pin ${def.pin}.`;
  }
  return `${def.name} (${def.pin}) streaming valid readings cleanly (${def.validDomain}).`;
};

const evaluateSensorHealth = (sensorKey, context = {}) => {
  const key = String(sensorKey || '').toLowerCase().trim();
  const def = SENSOR_HEALTH_DEFINITIONS.find(d => d.key === key) || {
    key,
    name: sensorKey,
    displayName: sensorKey,
    alertSensorName: sensorKey,
    pin: '--',
    signalType: 'Unknown',
    unit: '',
    validDomain: '--',
    defaultConfigured: true
  };

  const {
    telemetry = {},
    rawInputs = null,
    sensorTracker = {},
    diagnosticsConfig = {},
    serialConnected = false,
    serialState = 'DISCONNECTED',
    dataState = 'NO_DATA',
    lastPacketTime = null,
    staleTimeoutMs,
    offlineTimeoutMs,
    now = Date.now()
  } = context;

  const currentNow = Number.isFinite(Number(now)) ? Number(now) : Date.now();
  const staleMs = Math.max(1000, Number(diagnosticsConfig?.staleTimeoutMs ?? staleTimeoutMs ?? 3500));
  const offlineMs = Math.max(staleMs + 500, Number(diagnosticsConfig?.offlineTimeoutMs ?? offlineTimeoutMs ?? 7000));
  const tr = (sensorTracker && sensorTracker[key]) ? sensorTracker[key] : {};

  const sState = String(serialState || 'DISCONNECTED').toUpperCase();
  const dState = String(dataState || 'NO_DATA').toUpperCase();
  const controllerConnecting = sState === 'CONNECTING' || sState === 'RECONNECTING';
  const controllerConnected = Boolean(serialConnected) && !['DISCONNECTED', 'ERROR'].includes(sState) && dState !== 'DEVICE_DISCONNECTED';

  const usConnectedFlag = Boolean(telemetry?.ultrasonic?.connected);
  const usStatusRaw = String(telemetry?.ultrasonic?.status || telemetry?.ultrasonic_status || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  const usNoEcho = Boolean(
    key === 'ultrasonic' && (
      tr.noEcho ||
      telemetry?.ultrasonic?.no_echo ||
      telemetry?.ultrasonic_no_echo ||
      ['NO_ECHO', 'NOECHO', 'OUT_OF_RANGE', 'OUTOFRANGE', 'TIMEOUT', 'MAX_RANGE', 'NO_TARGET'].includes(usStatusRaw)
    )
  );
  const hasUsRawError = Boolean(
    rawInputs &&
    rawInputs.ultrasonic_distance !== undefined &&
    rawInputs.ultrasonic_distance !== null
  );
  const isConfigured = key === 'ultrasonic'
    ? Boolean(diagnosticsConfig?.ultrasonicConfigured || tr.seenConnected || usConnectedFlag || usNoEcho || hasUsRawError || tr.currentInvalid)
    : Boolean(def.defaultConfigured);

  const isEsp32 = Boolean(
    String(telemetry?.controller_type || telemetry?.device || diagnosticsConfig?.controllerType || '').toUpperCase().includes('ESP32') ||
    Number(telemetry?.adc_max) === 4095
  );
  const maxAdc = isEsp32 ? 4095 : 1023;
  const esp32DefOverrides = {
    ir: { pin: 'GPIO 27', signalType: 'Digital In (3.3V Active-LOW)' },
    eye: { pin: 'GPIO 34', signalType: 'Analog ADC1 (12-bit)', validDomain: '0 – 4095' },
    mq3: { pin: 'GPIO 35', signalType: 'Analog ADC1 (12-bit)', validDomain: '0 – 4095' },
    mq135: { pin: 'GPIO 32', signalType: 'Analog ADC1 (12-bit)', validDomain: '0 – 4095' },
    vibration: { pin: 'GPIO 26', signalType: 'Digital In (3.3V Active-HIGH)' },
    ultrasonic: { pin: 'GPIO 13 / GPIO 14' }
  };
  const effPin = (isEsp32 && esp32DefOverrides[key]?.pin) ? esp32DefOverrides[key].pin : def.pin;
  const effSignalType = (isEsp32 && esp32DefOverrides[key]?.signalType) ? esp32DefOverrides[key].signalType : def.signalType;
  const effValidDomain = (isEsp32 && esp32DefOverrides[key]?.validDomain) ? esp32DefOverrides[key].validDomain : def.validDomain;

  const rawCandidate = _extractRawChannelCandidate(key, telemetry, rawInputs);
  const valCheck = validateSensorChannelValue(
    key,
    rawCandidate,
    key === 'ultrasonic'
      ? {
          connected: usConnectedFlag || usNoEcho || hasUsRawError || Boolean(diagnosticsConfig?.ultrasonicConfigured),
          noEcho: usNoEcho,
          allowZero: ['CRITICAL', 'DANGER', 'WARNING', 'WARN', 'SAFE'].includes(usStatusRaw)
        }
      : { maxAdc }
  );

  const lastValidAt = tr.lastValidAt ?? (valCheck.valid && lastPacketTime ? Number(lastPacketTime) : null);
  const lastHbAt = tr.lastHbAt ?? ((valCheck.valid || usNoEcho) && lastPacketTime ? Number(lastPacketTime) : lastValidAt);
  const lastReceivedAt = tr.lastReceivedAt ?? (lastPacketTime ? Number(lastPacketTime) : null);
  const lastValidValue = tr.lastValidValue !== undefined ? tr.lastValidValue : (valCheck.valid ? valCheck.value : null);
  const ageMs = (usNoEcho ? lastHbAt : lastValidAt) !== null && (usNoEcho ? lastHbAt : lastValidAt) !== undefined
    ? Math.max(0, currentNow - Number(usNoEcho ? lastHbAt : lastValidAt))
    : null;
  const errorCount = Number(tr.errorCount || 0) + (valCheck.invalid && !tr.currentInvalid ? 1 : 0);
  const errorReason = tr.lastErrorReason || (valCheck.invalid ? valCheck.reason : null);

  let healthState = SENSOR_HEALTH_STATES.OFFLINE;
  let timeoutStatus = 'No Data';
  let isTimedOut = false;

  if (!isConfigured) {
    healthState = SENSOR_HEALTH_STATES.NOT_CONFIGURED;
    timeoutStatus = 'Not Configured';
  } else if (controllerConnecting || (controllerConnected && dState === 'NO_DATA' && lastValidAt === null && !usNoEcho && !valCheck.invalid && !tr.currentInvalid)) {
    healthState = SENSOR_HEALTH_STATES.CONNECTING;
    timeoutStatus = 'Awaiting First Packet';
  } else if (!controllerConnected) {
    healthState = SENSOR_HEALTH_STATES.OFFLINE;
    timeoutStatus = 'Controller USB Disconnected';
  } else if (tr.currentInvalid || valCheck.invalid) {
    healthState = SENSOR_HEALTH_STATES.INVALID_DATA;
    timeoutStatus = errorReason || 'Invalid Sensor Data';
  } else if (usNoEcho) {
    if (dState === 'STALE' || (ageMs !== null && ageMs >= offlineMs)) {
      isTimedOut = true;
      healthState = SENSOR_HEALTH_STATES.OFFLINE;
      timeoutStatus = `Timed Out (${ageMs !== null ? (ageMs / 1000).toFixed(1) + 's' : '> timeout'})`;
    } else if (ageMs !== null && ageMs >= staleMs) {
      isTimedOut = true;
      healthState = SENSOR_HEALTH_STATES.STALE;
      timeoutStatus = `Stale (${(ageMs / 1000).toFixed(1)}s)`;
    } else {
      healthState = SENSOR_HEALTH_STATES.ONLINE;
      timeoutStatus = ageMs !== null ? `No Echo / Out of Range (${ageMs}ms ago)` : 'No Echo / Out of Range';
    }
  } else if (dState === 'STALE' || tr.missingInLatest || (ageMs !== null && ageMs >= staleMs)) {
    isTimedOut = true;
    if (ageMs !== null && ageMs >= offlineMs) {
      healthState = SENSOR_HEALTH_STATES.OFFLINE;
      timeoutStatus = `Timed Out (${(ageMs / 1000).toFixed(1)}s >= ${(offlineMs / 1000).toFixed(1)}s)`;
    } else {
      healthState = SENSOR_HEALTH_STATES.STALE;
      timeoutStatus = (tr.missingInLatest && dState !== 'STALE' && (ageMs === null || ageMs < staleMs))
        ? 'Missing in Latest Frame'
        : `Stale (${ageMs !== null ? (ageMs / 1000).toFixed(1) + 's' : '> timeout'})`;
    }
  } else if (valCheck.valid || (lastValidAt !== null && ageMs !== null && ageMs < staleMs && !valCheck.missing)) {
    healthState = SENSOR_HEALTH_STATES.ONLINE;
    timeoutStatus = ageMs !== null ? `Fresh (${ageMs}ms ago)` : 'Fresh';
  } else {
    healthState = SENSOR_HEALTH_STATES.OFFLINE;
    timeoutStatus = 'Missing From Active Stream';
  }

  const colorMeta = HEALTH_STATE_COLOR_MAP[healthState] || HEALTH_STATE_COLOR_MAP.OFFLINE;
  const palette = statusColors[colorMeta.colorKey] || statusColors.OFFLINE;
  const isLive = healthState === SENSOR_HEALTH_STATES.ONLINE;
  const displayValue = (isLive && !usNoEcho) ? (valCheck.valid ? valCheck.value : lastValidValue) : null;

  return {
    key: def.key,
    name: def.name,
    displayName: def.displayName,
    alertSensorName: def.alertSensorName,
    pin: effPin,
    signalType: effSignalType,
    unit: def.unit,
    validDomain: effValidDomain,
    configured: isConfigured,
    healthState,
    noEcho: usNoEcho,
    colorKey: colorMeta.colorKey,
    palette,
    badgeLabel: usNoEcho && isLive ? 'NO ECHO / INVALID' : colorMeta.badgeLabel,
    isLive,
    isZero: isLive && displayValue === 0,
    displayValue,
    lastValidValue,
    lastValidAt,
    lastReceivedAt,
    ageMs,
    timeoutStatus,
    isTimedOut,
    errorCount,
    errorReason,
    lastInvalidRaw: tr.lastInvalidRaw || (valCheck.invalid ? String(rawCandidate) : null),
    troubleshooting: _buildTroubleshootingHint(def, healthState, {
      controllerConnected,
      errorReason,
      isConfigured
    })
  };
};

const evaluateAllSensorsHealth = (context = {}) => {
  const currentNow = Number.isFinite(Number(context?.now)) ? Number(context.now) : Date.now();
  const ctxWithNow = { ...context, now: currentNow };
  const controller = evaluateArduinoStatus(ctxWithNow);
  const sensors = SENSOR_HEALTH_DEFINITIONS.map(def => evaluateSensorHealth(def.key, ctxWithNow));
  const byKey = {};
  let totalConfigured = 0;
  let onlineCount = 0;
  let offlineCount = 0;
  let staleCount = 0;
  let invalidCount = 0;
  let connectingCount = 0;
  let notConfiguredCount = 0;
  let lastSuccessfulAt = context?.lastPacketTime ? Number(context.lastPacketTime) : null;

  sensors.forEach(s => {
    byKey[s.key] = s;
    if (s.lastValidAt !== null && s.lastValidAt !== undefined) {
      if (lastSuccessfulAt === null || Number(s.lastValidAt) > lastSuccessfulAt) {
        lastSuccessfulAt = Number(s.lastValidAt);
      }
    }
    if (!s.configured || s.healthState === SENSOR_HEALTH_STATES.NOT_CONFIGURED) {
      notConfiguredCount += 1;
      return;
    }
    totalConfigured += 1;
    if (s.healthState === SENSOR_HEALTH_STATES.ONLINE) onlineCount += 1;
    else if (s.healthState === SENSOR_HEALTH_STATES.STALE) staleCount += 1;
    else if (s.healthState === SENSOR_HEALTH_STATES.INVALID_DATA) invalidCount += 1;
    else if (s.healthState === SENSOR_HEALTH_STATES.CONNECTING) connectingCount += 1;
    else offlineCount += 1;
  });

  const availabilityPct = totalConfigured > 0
    ? Math.round((onlineCount / totalConfigured) * 1000) / 10
    : 0;

  return {
    now: currentNow,
    controller,
    sensors,
    byKey,
    summary: {
      totalConfigured,
      onlineCount,
      offlineCount,
      staleCount,
      invalidCount,
      connectingCount,
      notConfiguredCount,
      availabilityPct,
      lastSuccessfulAt
    }
  };
};

// --- ALERT-SPECIFIC DYNAMIC VOICE ANNOUNCEMENTS ENGINE ---
const VOICE_EVENT_TYPES = {
  OBSTACLE_DETECTED: 'OBSTACLE_DETECTED',
  ALCOHOL_DETECTED: 'ALCOHOL_DETECTED',
  DRIVER_DROWSINESS: 'DRIVER_DROWSINESS',
  EYE_CLOSED: 'EYE_CLOSED',
  SMOKE_DETECTED: 'SMOKE_DETECTED',
  VIBRATION_DETECTED: 'VIBRATION_DETECTED',
  ULTRASONIC_DANGER: 'ULTRASONIC_DANGER',
  ULTRASONIC_WARNING: 'ULTRASONIC_WARNING',
  RECOMMENDATION_EVENT: 'RECOMMENDATION_EVENT',
  SENSOR_OFFLINE: 'SENSOR_OFFLINE',
  SENSOR_STALE: 'SENSOR_STALE',
  SENSOR_INVALID: 'SENSOR_INVALID',
  SENSOR_RECOVERED: 'SENSOR_RECOVERED',
  SMS_STATUS: 'SMS_STATUS',
  UNKNOWN: 'UNKNOWN'
};

const _extractSensorNameForVoice = (alert = {}) => {
  const title = String(alert.title || alert.event || '');
  const parenMatch = title.match(/\(([^)]+)\)/);
  if (parenMatch && parenMatch[1]) {
    const inside = parenMatch[1].trim();
    if (!/^COM\d+$/i.test(inside) && !/^USB/i.test(inside)) {
      return inside;
    }
  }
  const senRaw = String(alert.sensor || '').trim();
  const senLow = senRaw.toLowerCase();
  if (senLow.includes('mq-3') || senLow.includes('alcohol')) return 'MQ-3';
  if (senLow.includes('mq-135') || senLow.includes('air quality') || senLow.includes('gas')) return 'MQ-135';
  if (senLow.includes('eye') || senLow.includes('drows')) return 'Eye Blink Sensor';
  if (senLow.includes('ultrasonic') || senLow.includes('distance')) return 'Ultrasonic Sensor';
  if (senLow.includes('vibration') || senLow.includes('sw-420')) return 'SW-420';
  if (senLow.includes('object') || senLow === 'ir' || senLow.includes('ir sensor')) return 'IR Sensor';
  if (senLow.includes('controller')) return 'Vehicle Controller';
  return senRaw || 'Sensor';
};

const _translateSensorNameVoiceHi = (name = '') => {
  const map = {
    'IR Sensor': 'IR सेंसर',
    'Eye Blink Sensor': 'आई ब्लिंक सेंसर',
    'MQ-3': 'MQ-3 सेंसर',
    'MQ-135': 'MQ-135 सेंसर',
    'SW-420': 'SW-420 सेंसर',
    'Ultrasonic Sensor': 'अल्ट्रासोनिक सेंसर',
    'Vehicle Controller': 'वाहन कंट्रोलर'
  };
  return map[name] || TRANSLATIONS.hi[name] || name || 'सेंसर';
};

const _extractNumericForVoice = (rawVal) => {
  if (rawVal === null || rawVal === undefined || rawVal === '' || typeof rawVal === 'boolean') return null;
  const s = String(rawVal).trim();
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Number.isInteger(n) || Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1);
};

const classifyVoiceEventType = (alert = {}) => {
  const explicitType = String(alert.eventType || alert.alertType || alert.type_code || '').toUpperCase().trim();
  if (explicitType && VOICE_EVENT_TYPES[explicitType]) {
    return explicitType;
  }
  const activeKey = String(alert.activeKey || alert.active_key || '').toLowerCase();
  const sevUp = String(alert.severity || '').toUpperCase().trim();
  const prioUp = String(alert.priority || classifyAlertPriority(alert)).toUpperCase().trim();
  const sensorLow = String(alert.sensor || '').toLowerCase();
  const textUp = `${alert.title || ''} ${alert.event || ''} ${alert.description || ''} ${alert.message || ''}`.toUpperCase();

  // Recovery & Restored events first
  if (
    sevUp === 'RECOVERY' ||
    textUp.includes('RESTORED') ||
    textUp.includes('SENSOR_RECOVERED') ||
    textUp.includes('PATH CLEAR') ||
    textUp.includes('ALCOHOL LEVEL NORMAL') ||
    textUp.includes('AIR QUALITY NORMAL') ||
    textUp.includes('DISTANCE CLEAR') ||
    textUp.includes('VEHICLE CONNECTED')
  ) {
    return VOICE_EVENT_TYPES.SENSOR_RECOVERED;
  }

  // Sensor Health fault events
  if (activeKey.startsWith('health:') || textUp.includes('INVALID SENSOR DATA') || textUp.includes('SENSOR_INVALID')) {
    if (textUp.includes('INVALID')) return VOICE_EVENT_TYPES.SENSOR_INVALID;
    if (textUp.includes('STALE')) return VOICE_EVENT_TYPES.SENSOR_STALE;
    return VOICE_EVENT_TYPES.SENSOR_OFFLINE;
  }
  if (textUp.includes('SENSOR OFFLINE') || textUp.includes('DISCONNECTED')) {
    return VOICE_EVENT_TYPES.SENSOR_OFFLINE;
  }

  // Core Hazard / Alert Types
  if (activeKey === 'vibration:alert' || textUp.includes('ABNORMAL VIBRATION') || textUp.includes('IMPACT') || textUp.includes('ACCIDENT') || sensorLow.includes('vibration') || sensorLow.includes('sw-420')) {
    return VOICE_EVENT_TYPES.VIBRATION_DETECTED;
  }
  if (
    activeKey === 'ultrasonic:warn' ||
    textUp.includes('OBSTACLE CAUTION') ||
    textUp.includes('CAUTION! OBSTACLE AHEAD') ||
    textUp.includes('WARNING DISTANCE') ||
    ((sensorLow.includes('ultrasonic') || sensorLow.includes('hc-sr04')) && (prioUp === 'WARNING' || sevUp === 'WARN' || sevUp === 'WARNING'))
  ) {
    return VOICE_EVENT_TYPES.ULTRASONIC_WARNING;
  }
  if (activeKey === 'ultrasonic:alert' || activeKey === 'ultrasonic:danger' || textUp.includes('CLOSE OBSTACLE') || textUp.includes('VERY CLOSE') || sensorLow.includes('ultrasonic') || sensorLow.includes('hc-sr04') || sensorLow.includes('distance')) {
    return VOICE_EVENT_TYPES.ULTRASONIC_DANGER;
  }
  if (activeKey === 'ir:alert' || textUp.includes('FRONT OBSTACLE') || textUp.includes('OBSTACLE DETECTED') || textUp.includes('OBSTACLE AHEAD') || (sensorLow.includes('object detection') && !textUp.includes('INVALID'))) {
    return VOICE_EVENT_TYPES.OBSTACLE_DETECTED;
  }
  if (activeKey === 'eye:alert' || sensorLow.includes('eye') || textUp.includes('EYE_CLOSED') || textUp.includes('DROWSINESS') || textUp.includes('SLEEPY') || textUp.includes('EYES ARE CLOSED')) {
    if (textUp.includes('INITIAL') || textUp.includes('SLEEPY') || (prioUp === 'WARNING' && !textUp.includes('PROLONGED') && !textUp.includes('EYE_CLOSED'))) {
      return VOICE_EVENT_TYPES.DRIVER_DROWSINESS;
    }
    return VOICE_EVENT_TYPES.EYE_CLOSED;
  }
  if (activeKey === 'mq3:alert' || sensorLow.includes('alcohol') || sensorLow.includes('mq-3') || textUp.includes('ALCOHOL')) {
    return VOICE_EVENT_TYPES.ALCOHOL_DETECTED;
  }
  if (activeKey === 'mq135:alert' || sensorLow.includes('air quality') || sensorLow.includes('mq-135') || textUp.includes('SMOKE') || textUp.includes('GAS')) {
    return VOICE_EVENT_TYPES.SMOKE_DETECTED;
  }
  if (sensorLow.includes('cellular') || sensorLow.includes('sms') || textUp.includes('SMS ')) {
    return VOICE_EVENT_TYPES.SMS_STATUS;
  }

  return VOICE_EVENT_TYPES.UNKNOWN;
};

const buildAlertVoiceAnnouncement = (alert = {}, lang = 'en') => {
  const isHi = String(lang || '').toLowerCase() === 'hi';
  const priority = classifyAlertPriority(alert);
  const eventType = classifyVoiceEventType(alert);
  const sensorName = _extractSensorNameForVoice(alert);
  const sensorNameHi = _translateSensorNameVoiceHi(sensorName);
  const distVal = _extractNumericForVoice(alert.distanceCm ?? alert.ultrasonicDistance ?? (eventType === VOICE_EVENT_TYPES.ULTRASONIC_DANGER || eventType === VOICE_EVENT_TYPES.ULTRASONIC_WARNING ? alert.triggerValue : null));
  const rawReading = _extractNumericForVoice(alert.triggerValue ?? alert.readingValue ?? alert.value);
  const rawTitle = String(alert.title || alert.event || '').trim();
  const rawDesc = String(alert.description || alert.message || alert.triggerReason || '').trim();
  const translatorHi = createTranslator('hi');

  if (alert.voiceText) {
    return {
      text: isHi ? String(alert.voiceTextHi || alert.voiceText) : String(alert.voiceText),
      lang: isHi ? 'hi-IN' : 'en-US',
      eventType,
      priority,
      sensorName
    };
  }

  let text = '';

  switch (eventType) {
    case VOICE_EVENT_TYPES.OBSTACLE_DETECTED:
      if (isHi) {
        text = distVal
          ? `चेतावनी! आगे ${distVal} सेंटीमीटर पर अवरोध है। कृपया वाहन रोकें।`
          : 'चेतावनी! आगे अवरोध है। कृपया वाहन रोकें।';
      } else {
        text = distVal
          ? `Warning! Obstacle detected at ${distVal} centimeters. Please stop the vehicle.`
          : 'Warning! Obstacle ahead. Please stop the vehicle.';
      }
      break;

    case VOICE_EVENT_TYPES.ALCOHOL_DETECTED:
      if (isHi) {
        text = rawReading
          ? `खतरा! अल्कोहल पाया गया है, स्तर ${rawReading}। कृपया वाहन न चलाएँ।`
          : 'खतरा! अल्कोहल पाया गया है। कृपया वाहन न चलाएँ।';
      } else {
        text = rawReading
          ? `Danger! Alcohol detected at level ${rawReading}. Please do not drive.`
          : 'Danger! Alcohol detected. Please do not drive.';
      }
      break;

    case VOICE_EVENT_TYPES.DRIVER_DROWSINESS:
      text = isHi
        ? 'चेतावनी! चालक को नींद आ रही है। कृपया विश्राम लें।'
        : 'Warning! Driver feeling sleepy. Please take a break.';
      break;

    case VOICE_EVENT_TYPES.EYE_CLOSED:
      text = isHi
        ? 'सावधान! चालक की आँखें बंद हैं। कृपया सतर्क रहें।'
        : 'Alert! Driver eyes are closed. Please stay alert.';
      break;

    case VOICE_EVENT_TYPES.SMOKE_DETECTED:
      if (isHi) {
        text = rawReading
          ? `खतरा! धुआँ या गैस पाई गई है, स्तर ${rawReading}। कृपया वाहन की जाँच करें।`
          : 'खतरा! धुआँ पाया गया है। कृपया वाहन की जाँच करें।';
      } else {
        text = rawReading
          ? `Danger! Smoke detected at level ${rawReading}. Please check the vehicle.`
          : 'Danger! Smoke detected. Please check the vehicle.';
      }
      break;

    case VOICE_EVENT_TYPES.VIBRATION_DETECTED:
      text = isHi
        ? 'आपातकाल! असामान्य कंपन पाया गया है। कृपया वाहन की जाँच करें।'
        : 'Emergency! Abnormal vibration detected. Please check the vehicle.';
      break;

    case VOICE_EVENT_TYPES.ULTRASONIC_WARNING:
      if (isHi) {
        text = distVal
          ? `सावधान! आगे ${distVal} सेंटीमीटर पर अवरोध है। कृपया गति कम करें।`
          : 'सावधान! आगे अवरोध है।';
      } else {
        text = distVal
          ? `Caution! Obstacle ahead at ${distVal} centimeters.`
          : 'Caution! Obstacle ahead.';
      }
      break;

    case VOICE_EVENT_TYPES.ULTRASONIC_DANGER:
      if (isHi) {
        text = distVal
          ? `चेतावनी! वस्तु ${distVal} सेंटीमीटर की दूरी पर बहुत पास है। वाहन रोकें।`
          : 'चेतावनी! वस्तु बहुत पास है। वाहन रोकें।';
      } else {
        text = distVal
          ? `Warning! Object is very close at ${distVal} centimeters. Stop the vehicle.`
          : 'Warning! Object is very close. Stop the vehicle.';
      }
      break;

    case VOICE_EVENT_TYPES.RECOMMENDATION_EVENT:
      text = isHi
        ? (alert.voiceTextHi || `${translatorHi(rawTitle)}। ${rawDesc}`)
        : (alert.voiceText || `${rawTitle}. ${rawDesc}`.trim());
      break;

    case VOICE_EVENT_TYPES.SENSOR_OFFLINE:
      text = isHi
        ? `चेतावनी! ${sensorNameHi} डिस्कनेक्ट हो गया है। कृपया कनेक्शन जाँचें।`
        : `Warning! ${sensorName} disconnected. Please check the connection.`;
      break;

    case VOICE_EVENT_TYPES.SENSOR_STALE:
      text = isHi
        ? `चेतावनी! ${sensorNameHi} से नया डेटा नहीं मिल रहा है। कृपया कनेक्शन जाँचें।`
        : `Warning! No recent data from ${sensorName}. Please check the connection.`;
      break;

    case VOICE_EVENT_TYPES.SENSOR_INVALID:
      text = isHi
        ? `चेतावनी! ${sensorNameHi} से अमान्य डेटा प्राप्त हुआ है। कृपया सेंसर की जाँच करें।`
        : `Warning! Invalid data received from ${sensorName}. Please check the sensor.`;
      break;

    case VOICE_EVENT_TYPES.SENSOR_RECOVERED: {
      const textUp = rawTitle.toUpperCase();
      if (textUp.includes('RESTORED') && (textUp.includes('SENSOR') || String(alert.activeKey || '').includes('recovery'))) {
        if (textUp.includes('ALERTNESS')) {
          text = isHi
            ? 'सूचना! चालक सतर्कता सामान्य हो गई है।'
            : 'Information! Driver alertness restored.';
        } else {
          text = isHi
            ? `सूचना! ${sensorNameHi} कनेक्शन फिर से जुड़ गया है।`
            : `Information! ${sensorName} connection restored.`;
        }
      } else if (textUp.includes('VEHICLE CONNECTED')) {
        text = isHi
          ? 'सूचना! वाहन कंट्रोलर कनेक्शन सक्रिय है।'
          : 'Information! Vehicle controller connection active.';
      } else if (textUp.includes('PATH CLEAR') || textUp.includes('DISTANCE CLEAR') || textUp.includes('ALCOHOL LEVEL NORMAL') || textUp.includes('AIR QUALITY NORMAL')) {
        text = isHi
          ? `सूचना! ${translatorHi(rawTitle)}।`
          : `Information! ${rawTitle}. ${rawDesc && rawDesc !== rawTitle ? rawDesc : ''}`.trim();
      } else {
        text = isHi
          ? `सूचना! ${sensorNameHi} कनेक्शन फिर से जुड़ गया है।`
          : `Information! ${sensorName} connection restored.`;
      }
      break;
    }

    case VOICE_EVENT_TYPES.SMS_STATUS:
      if (rawTitle.toUpperCase().includes('FAILED')) {
        text = isHi
          ? 'चेतावनी! आपातकालीन SMS भेजना विफल रहा। कृपया मॉडेम या नेटवर्क जाँचें।'
          : 'Warning! Emergency SMS delivery failed. Please check the modem or network.';
      } else {
        text = isHi
          ? `सूचना! ${translatorHi(rawTitle)}।`
          : `Information! ${rawTitle}.`;
      }
      break;

    default: {
      const detailText = rawDesc && rawDesc.toLowerCase() !== rawTitle.toLowerCase()
        ? `${rawTitle ? rawTitle + '. ' : ''}${rawDesc}`
        : (rawTitle || rawDesc || `${sensorName} event`);
      if (isHi) {
        const prefixHi = priority === 'CRITICAL' ? 'आपातकाल!' : priority === 'WARNING' ? 'चेतावनी!' : 'सूचना!';
        const trTitle = rawTitle ? translatorHi(rawTitle) : '';
        const hiBody = trTitle && trTitle !== rawTitle ? trTitle : detailText;
        text = `${prefixHi} ${sensorNameHi}: ${hiBody}`;
      } else {
        const prefixEn = priority === 'CRITICAL' ? 'Emergency!' : priority === 'WARNING' ? 'Warning!' : 'Information!';
        text = `${prefixEn} ${sensorName}: ${detailText}`;
      }
      break;
    }
  }

  return {
    eventType,
    priority,
    sensorName,
    lang: isHi ? 'hi' : 'en',
    bcp47Lang: isHi ? 'hi-IN' : 'en-US',
    text: text.replace(/\s+/g, ' ').trim()
  };
};

class AlertVoiceAnnouncer {
  constructor() {
    this.enabled = true;
    this.volume = 0.85;
    this.rate = 0.96;
    this.pitch = 1.02;
    this.lang = 'en';
    this.queue = [];
    this.isSpeaking = false;
    this.currentItem = null;
    this.seqCounter = 0;
    this.spokenIds = new Set();
    this.activeUnresolvedKeys = {};
    this.recentPhrases = {}; // phraseKey -> timestampMs
    this.spokenHistory = []; // rolling diagnostic log (max 50)
    this._customSpeaker = null;
    this._speakDelayTimer = null;
    this._cachedVoices = [];
    this.preferredVoices = {
      en: (typeof window !== 'undefined' && window.localStorage) ? (window.localStorage.getItem('driversafe_voice_uri_en') || 'auto') : 'auto',
      hi: (typeof window !== 'undefined' && window.localStorage) ? (window.localStorage.getItem('driversafe_voice_uri_hi') || 'auto') : 'auto'
    };
    this._initVoices();
  }

  _initVoices() {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.speechSynthesis.getVoices !== 'function') {
      return;
    }
    const refresh = () => {
      try {
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length > 0) this._cachedVoices = list;
      } catch (e) { }
    };
    refresh();
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', refresh);
      } else if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = refresh;
      }
    } catch (e) { }
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.stopAll();
    }
  }

  setLanguage(lang) {
    this.lang = String(lang || '').toLowerCase() === 'hi' ? 'hi' : 'en';
  }

  setVolume(val) {
    const n = Number(val);
    if (Number.isFinite(n)) {
      this.volume = Math.max(0, Math.min(1, n));
    }
  }

  setPreferredVoice(lang, voiceURI) {
    const key = String(lang || '').toLowerCase() === 'hi' ? 'hi' : 'en';
    const val = voiceURI ? String(voiceURI) : 'auto';
    this.preferredVoices[key] = val;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(`driversafe_voice_uri_${key}`, val);
      } catch (e) { }
    }
  }

  getPreferredVoice(lang) {
    const key = String(lang || '').toLowerCase() === 'hi' ? 'hi' : 'en';
    return this.preferredVoices[key] || 'auto';
  }

  seedExistingAlerts(alertsList) {
    if (!Array.isArray(alertsList)) return;
    alertsList.forEach(a => {
      if (!a || typeof a !== 'object') return;
      const uid = a.alertUid || a.alert_uid;
      const id = a.id ?? a.backendId;
      if (uid) this.spokenIds.add(String(uid));
      if (id !== undefined && id !== null) this.spokenIds.add(String(id));
      const aKey = a.activeKey || a.active_key;
      const prio = classifyAlertPriority(a);
      if (aKey && !a.resolved && (prio === 'CRITICAL' || prio === 'WARNING')) {
        this.activeUnresolvedKeys[aKey] = {
          priority: prio,
          rank: ALERT_PRIORITY_ORDER[prio] ?? 2,
          resolved: false,
          alertUid: uid || String(id || '')
        };
      } else if (aKey && a.resolved && this.activeUnresolvedKeys[aKey]) {
        this.activeUnresolvedKeys[aKey].resolved = true;
      }
    });
  }

  markResolved(alertOrKey) {
    const aKey = typeof alertOrKey === 'string'
      ? alertOrKey
      : (alertOrKey?.activeKey || alertOrKey?.active_key);
    if (aKey && this.activeUnresolvedKeys[aKey]) {
      this.activeUnresolvedKeys[aKey].resolved = true;
      if (this.activeUnresolvedKeys[aKey].text) {
        delete this.recentPhrases[this.activeUnresolvedKeys[aKey].text];
      }
    }
    const uid = typeof alertOrKey === 'object' ? (alertOrKey?.alertUid || alertOrKey?.alert_uid) : null;
    if (uid) this.spokenIds.add(String(uid));
  }

  resetDedupState() {
    this.spokenIds.clear();
    this.activeUnresolvedKeys = {};
    this.recentPhrases = {};
    this.queue = [];
    this.spokenHistory = [];
    this.stopAll();
  }

  _stopActiveSpeech() {
    this.isSpeaking = false;
    this.currentItem = null;
    if (this._speakDelayTimer) {
      clearTimeout(this._speakDelayTimer);
      this._speakDelayTimer = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try {
        window.speechSynthesis.cancel();
      } catch (e) { }
    }
  }

  stopAll() {
    this.queue = [];
    this._stopActiveSpeech();
  }

  _scoreVoice(voice, bcp47Lang) {
    if (!voice) return -999;
    const vLang = String(voice.lang || '').toLowerCase();
    const target = String(bcp47Lang || 'en-US').toLowerCase();
    const prefix = target.split('-')[0];
    const name = String(voice.name || '').toLowerCase();

    if (!vLang.startsWith(prefix)) return -200;

    let score = 0;
    if (vLang === target) score += 60;
    else if (prefix === 'en' && (vLang === 'en-in' || vLang === 'en-us' || vLang === 'en-gb')) score += 45;
    else score += 25;

    if (/(natural|online|neural|wavenet|studio|multilingual|enhanced|premium)/.test(name)) score += 120;
    if (/google/.test(name)) score += 80;
    if (/(aria|jenny|ava|andrew|brian|emma|guy|ana|neerja|prabhat|swara|madhur|samantha|daniel|karen|rishi|lekha|heera)/.test(name)) score += 45;
    if (/(david|zira|mark|hemant|kalpana|espeak|festival)/.test(name)) score -= 60;
    if (voice.localService === false) score += 20;

    return score;
  }

  getAvailableVoices(lang = this.lang) {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.speechSynthesis.getVoices !== 'function') {
      return [];
    }
    try {
      const bcp47Lang = String(lang || '').toLowerCase() === 'hi' ? 'hi-IN' : 'en-US';
      const prefix = bcp47Lang.split('-')[0];
      const raw = window.speechSynthesis.getVoices() || [];
      const list = raw.length > 0 ? raw : (this._cachedVoices || []);
      return list
        .filter(v => String(v.lang || '').toLowerCase().startsWith(prefix))
        .sort((a, b) => this._scoreVoice(b, bcp47Lang) - this._scoreVoice(a, bcp47Lang));
    } catch (e) {
      return [];
    }
  }

  _pickSpeechVoice(bcp47Lang) {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.speechSynthesis.getVoices !== 'function') {
      return null;
    }
    try {
      const raw = window.speechSynthesis.getVoices() || [];
      const voices = raw.length > 0 ? raw : (this._cachedVoices || []);
      if (!voices.length) return null;

      const prefix = String(bcp47Lang || 'en-US').split('-')[0].toLowerCase();
      const langKey = prefix === 'hi' ? 'hi' : 'en';
      const preferredUri = this.preferredVoices[langKey];
      if (preferredUri && preferredUri !== 'auto') {
        const manual = voices.find(v => v.voiceURI === preferredUri || v.name === preferredUri);
        if (manual) return manual;
      }

      const ranked = voices
        .filter(v => String(v.lang || '').toLowerCase().startsWith(prefix))
        .sort((a, b) => this._scoreVoice(b, bcp47Lang) - this._scoreVoice(a, bcp47Lang));
      return ranked[0] || null;
    } catch (e) {
      return null;
    }
  }

  _formatForNaturalSpeech(text) {
    return String(text || '')
      .replace(/!\s+/g, ', ')
      .replace(/!/g, '.')
      .replace(/:\s+/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  _flushQueue() {
    if (this.isSpeaking || this.queue.length === 0) return;

    // Enforce CRITICAL > WARNING > INFO, then FIFO within equal priority
    this.queue.sort((a, b) => (a.rank - b.rank) || (a.seq - b.seq));
    const item = this.queue.shift();
    if (!item) return;

    this.isSpeaking = true;
    this.currentItem = item;
    this.spokenHistory.unshift({
      ...item,
      spokenAt: Date.now()
    });
    if (this.spokenHistory.length > 50) {
      this.spokenHistory.length = 50;
    }

    if (typeof this._customSpeaker === 'function') {
      try {
        this._customSpeaker(item, () => {
          this.isSpeaking = false;
          this.currentItem = null;
          this._flushQueue();
        });
        return;
      } catch (e) {
        this.isSpeaking = false;
        this.currentItem = null;
      }
    }

    const canSpeak = typeof window !== 'undefined' &&
      typeof window.speechSynthesis !== 'undefined' &&
      typeof window.SpeechSynthesisUtterance === 'function';

    if (!canSpeak) {
      this.isSpeaking = false;
      this.currentItem = null;
      this._flushQueue();
      return;
    }

    try {
      const spokenText = this._formatForNaturalSpeech(item.text);
      const utter = new window.SpeechSynthesisUtterance(spokenText);
      const voice = this._pickSpeechVoice(item.bcp47Lang);
      utter.lang = (voice && voice.lang) ? voice.lang : item.bcp47Lang;
      utter.volume = this.volume;
      const isNaturalOnline = voice && /(natural|online|neural|google)/i.test(voice.name || '');
      utter.rate = isNaturalOnline ? 0.98 : this.rate;
      utter.pitch = isNaturalOnline ? 1.0 : this.pitch;
      if (voice) utter.voice = voice;

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        this.isSpeaking = false;
        this.currentItem = null;
        this._flushQueue();
      };

      utter.onend = finish;
      utter.onerror = finish;
      // Short pause so any preceding notification chime finishes cleanly before speech begins
      this._speakDelayTimer = setTimeout(() => {
        this._speakDelayTimer = null;
        if (!this.isSpeaking || this.currentItem !== item) return;
        try {
          window.speechSynthesis.speak(utter);
        } catch (err) {
          finish();
        }
      }, 180);
      // Failsafe timer if browser blocks/suspends autoplay audio without firing onend
      setTimeout(finish, Math.max(3000, Math.min(9500, spokenText.length * 100)));
    } catch (e) {
      this.isSpeaking = false;
      this.currentItem = null;
      this._flushQueue();
    }
  }

  announce(alert, options = {}) {
    if (!alert || typeof alert !== 'object') {
      return { announced: false, reason: 'INVALID_ALERT' };
    }
    const force = Boolean(options.force);
    const speakLang = options.lang || this.lang || 'en';
    if (!force && !this.enabled) {
      return { announced: false, reason: 'VOICE_DISABLED' };
    }
    if (!force && (alert.speak === false || alert.hydrated === true)) {
      return { announced: false, reason: 'SUPPRESSED_NON_LIVE' };
    }
    if (!force && String(alert.source || '').toUpperCase() === 'SYSTEM' && !alert.allowVoice) {
      return { announced: false, reason: 'SYSTEM_STARTUP_SILENT' };
    }
    if (!force && alert.resolved === true) {
      return { announced: false, reason: 'ALREADY_RESOLVED' };
    }

    const built = buildAlertVoiceAnnouncement(alert, speakLang);
    const rank = ALERT_PRIORITY_ORDER[built.priority] ?? 2;
    const alertId = alert.alertUid || alert.alert_uid || (alert.id !== undefined ? String(alert.id) : null);
    const activeKey = alert.activeKey || alert.active_key || null;
    const nowMs = Number.isFinite(Number(options.nowMs)) ? Number(options.nowMs) : Date.now();

    if (!force) {
      if (alertId && this.spokenIds.has(String(alertId))) {
        return { announced: false, reason: 'DUPLICATE_ALERT_ID', ...built };
      }
      if (activeKey && (built.priority === 'CRITICAL' || built.priority === 'WARNING')) {
        const existing = this.activeUnresolvedKeys[activeKey];
        if (existing && !existing.resolved && rank >= existing.rank) {
          return { announced: false, reason: 'UNRESOLVED_ACTIVE_KEY', ...built };
        }
      }
      const prevPhraseTs = this.recentPhrases[built.text];
      if (prevPhraseTs && (nowMs - prevPhraseTs < 1500) && rank > 0) {
        return { announced: false, reason: 'COOLDOWN_DUPLICATE', ...built };
      }
    }

    if (alertId) this.spokenIds.add(String(alertId));
    if (activeKey && (built.priority === 'CRITICAL' || built.priority === 'WARNING')) {
      this.activeUnresolvedKeys[activeKey] = {
        priority: built.priority,
        rank,
        resolved: false,
        alertUid: alertId || '',
        text: built.text
      };
    }
    this.recentPhrases[built.text] = nowMs;

    this.seqCounter += 1;
    const item = {
      seq: this.seqCounter,
      id: alertId,
      activeKey,
      eventType: built.eventType,
      priority: built.priority,
      rank,
      sensorName: built.sensorName,
      lang: built.lang,
      bcp47Lang: built.bcp47Lang,
      text: built.text,
      createdAt: nowMs
    };

    // CRITICAL priority preempts lower-priority active speech cleanly (and re-queues interrupted WARNING once)
    if (this.isSpeaking && this.currentItem && item.rank < this.currentItem.rank) {
      const preempted = this.currentItem;
      this._stopActiveSpeech();
      if (!preempted._requeued && preempted.rank === 1) {
        this.queue.push({ ...preempted, _requeued: true });
      }
    }

    this.queue.push(item);
    this.queue.sort((a, b) => (a.rank - b.rank) || (a.seq - b.seq));
    if (this.queue.length > 12) {
      this.queue.length = 12;
    }

    if (!options.deferFlush) {
      this._flushQueue();
    }

    return { announced: true, item, ...built };
  }
}

const alertVoiceAnnouncer = new AlertVoiceAnnouncer();

// --- REAL-TIME SMART SAFETY RECOMMENDATION ENGINE ---
const RECOMMENDATION_SEVERITY = {
  CRITICAL: 'CRITICAL',
  WARNING: 'WARNING',
  INFO: 'INFO'
};

const RECOMMENDATION_STATUS = {
  ACTIVE: 'ACTIVE',
  RESOLVED: 'RESOLVED',
  NORMAL: 'NORMAL'
};

const RECOMMENDATION_SEVERITY_RANK = {
  CRITICAL: 0,
  WARNING: 1,
  INFO: 2
};

const ALL_SMART_REC_KEYS = [
  'rec:controller:offline',
  'rec:ultrasonic:danger',
  'rec:ultrasonic:warn',
  'rec:ultrasonic:offline',
  'rec:ultrasonic:no_echo',
  'rec:ultrasonic:safe',
  'rec:ir:obstacle',
  'rec:ir:offline',
  'rec:eye:prolonged',
  'rec:eye:closed',
  'rec:eye:offline',
  'rec:mq3:alcohol',
  'rec:mq3:offline',
  'rec:mq135:gas',
  'rec:mq135:offline',
  'rec:vibration:impact',
  'rec:vibration:offline',
  'rec:motor:stopped',
  'rec:motor:reduced',
  'rec:motor:standby',
  'rec:motor:normal'
];

const _REC_STATIC_HI_MAP = {
  'Hardware Controller Disconnected': 'हार्डवेयर कंट्रोलर डिस्कनेक्ट है',
  'Stop Vehicle & Check Front Obstacle': 'वाहन रोकें और सामने का अवरोध जाँचें',
  'Reduce Speed & Maintain Safe Distance': 'गति कम करें और सुरक्षित दूरी बनाए रखें',
  'Check Ultrasonic Wiring & Connection': 'अल्ट्रासोनिक वायरिंग और कनेक्शन जाँचें',
  'Ultrasonic Echo Unavailable (NO ECHO)': 'अल्ट्रासोनिक प्रतिध्वनि अनुपलब्ध (NO ECHO)',
  'Front Distance Safe — Continue Monitoring': 'सामने की दूरी सुरक्षित — निगरानी जारी रखें',
  'Check Front Path Immediately': 'तुरंत सामने का रास्ता जाँचें',
  'Check IR Obstacle Sensor Wiring': 'IR अवरोध सेंसर की वायरिंग जाँचें',
  'Stop Safely & Take Rest (Drowsiness)': 'सुरक्षित रूप से रुकें और विश्राम लें (नींद का संकेत)',
  'Keep Attention on the Road': 'सड़क पर पूरा ध्यान बनाए रखें',
  'Check Eye Sensor Placement & Wiring': 'आई सेंसर की स्थिति और वायरिंग जाँचें',
  'Do Not Drive — Alcohol Detected': 'वाहन न चलाएँ — अल्कोहल का संकेत मिला',
  'Verify MQ-3 Alcohol Sensor Connection': 'MQ-3 अल्कोहल सेंसर कनेक्शन सत्यापित करें',
  'Open Windows / Check Gas Leakage': 'खिड़कियाँ खोलें / संभावित गैस रिसाव जाँचें',
  'Check Gas Sensor Wiring': 'गैस सेंसर की वायरिंग जाँचें',
  'Check Vehicle & Driver Condition': 'वाहन और चालक की स्थिति तुरंत जाँचें',
  'Check Vibration Sensor Wiring': 'वाइब्रेशन सेंसर की वायरिंग जाँचें',
  'Vehicle Stopped — Inspect Active Safety Event': 'वाहन रुका हुआ — सक्रिय सुरक्षा घटना की जाँच करें',
  'Caution Mode — Proceed Carefully': 'सावधानी मोड — कम गति से सावधानीपूर्वक चलें',
  'Motor Running Normal — Continue Monitoring': 'मोटर सामान्य चल रही है — निगरानी जारी रखें'
};

const sortSmartRecommendations = (list = []) => {
  return [...list].sort((a, b) => {
    const rA = RECOMMENDATION_SEVERITY_RANK[String(a?.severity || 'INFO').toUpperCase()] ?? 2;
    const rB = RECOMMENDATION_SEVERITY_RANK[String(b?.severity || 'INFO').toUpperCase()] ?? 2;
    if (rA !== rB) return rA - rB;
    const wA = Number(a?.weight || 0);
    const wB = Number(b?.weight || 0);
    if (wA !== wB) return wB - wA;
    return String(a?.rec_key || '').localeCompare(String(b?.rec_key || ''));
  });
};

const _extractHealthState = (diagnostics = {}, key = '') => {
  if (!diagnostics || !key) return null;
  if (diagnostics.byKey && diagnostics.byKey[key]) return diagnostics.byKey[key];
  if (Array.isArray(diagnostics.sensors)) {
    return diagnostics.sensors.find(s => s && s.key === key) || null;
  }
  return null;
};

const _isChannelOfflineOrFaulty = (chHealth) => {
  if (!chHealth) return false;
  const st = String(chHealth.healthState || chHealth.health_state || '').toUpperCase().trim();
  return ['OFFLINE', 'STALE', 'INVALID DATA', 'INVALID_DATA', 'NOT CONFIGURED', 'NOT_CONFIGURED'].includes(st);
};

/**
 * Derive deduplicated, priority-sorted smart driver recommendations strictly from real hardware state.
 * Never invents readings and suppresses "continue monitoring" INFO items whenever any CRITICAL condition exists.
 */
const evaluateSmartRecommendations = (context = {}) => {
  const telemetry = context.telemetry || {};
  const thresholds = context.thresholds || {};
  const diagnostics = context.diagnostics || telemetry.sensor_diagnostics || {};
  const nowIso = telemetry.timestamp || context.timestamp || new Date().toISOString().replace('T', ' ').slice(0, 19);

  const sState = String(context.serialState || (context.serialConnected ? 'CONNECTED' : 'DISCONNECTED')).toUpperCase();
  const dState = String(context.dataState || 'NO_DATA').toUpperCase();
  const isHwOnline = Boolean(
    context.serialConnected &&
    !['DISCONNECTED', 'ERROR'].includes(sState) &&
    !['DEVICE_DISCONNECTED', 'NO_DATA'].includes(dState)
  );

  const items = [];
  const pushRec = (rec) => {
    items.push({
      rec_key: rec.rec_key,
      title: rec.title,
      titleHi: rec.titleHi || _REC_STATIC_HI_MAP[rec.title] || rec.title,
      reason: rec.reason,
      reasonHi: rec.reasonHi || rec.reason,
      sensor: rec.sensor,
      sensorHi: _translateSensorNameVoiceHi(rec.sensor),
      pin: rec.pin || '',
      severity: rec.severity,
      suggested_action: rec.suggested_action,
      actionHi: rec.actionHi || rec.suggested_action,
      status: rec.status || RECOMMENDATION_STATUS.ACTIVE,
      timestamp: nowIso,
      weight: rec.weight || 0,
      voiceEvent: rec.voiceEvent || null
    });
  };

  if (!isHwOnline) {
    pushRec({
      rec_key: 'rec:controller:offline',
      title: 'Hardware Controller Disconnected',
      reason: dState === 'STALE'
        ? 'Arduino telemetry stream timed out'
        : 'No live serial telemetry packets from Arduino UNO R3',
      reasonHi: dState === 'STALE'
        ? 'Arduino टेलीमेट्री स्ट्रीम का समय समाप्त हो गया'
        : 'Arduino UNO R3 से लाइव सीरियल पैकेट प्राप्त नहीं हो रहे हैं',
      sensor: 'Vehicle Controller',
      pin: 'USB Serial',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Connect Arduino UNO R3 via USB, verify COM port wiring, and wait for live packets.',
      actionHi: 'USB से Arduino UNO R3 जोड़ें, COM पोर्ट व वायरिंग जाँचें, और लाइव पैकेट की प्रतीक्षा करें।',
      weight: 45
    });
    pushRec({
      rec_key: 'rec:ultrasonic:offline',
      title: 'Check Ultrasonic Wiring & Connection',
      reason: 'HC-SR04 live distance readings require active controller telemetry',
      reasonHi: 'HC-SR04 लाइव दूरी रीडिंग के लिए सक्रिय कंट्रोलर टेलीमेट्री आवश्यक है',
      sensor: 'Ultrasonic Sensor',
      pin: 'D11 / D12',
      severity: RECOMMENDATION_SEVERITY.INFO,
      suggested_action: 'Verify HC-SR04 VCC (5V), GND, TRIG (D11), and ECHO (D12) wiring before operating.',
      actionHi: 'संचालन से पहले HC-SR04 VCC (5V), GND, TRIG (D11) और ECHO (D12) वायरिंग जाँचें।',
      weight: 20
    });

    const sortedStandby = sortSmartRecommendations(items);
    const activeSetStandby = new Set(sortedStandby.map(x => x.rec_key));
    return {
      isHwOnline: false,
      hasCritical: false,
      hasWarning: true,
      active: sortedStandby,
      topThree: sortedStandby.slice(0, 3),
      resolvedKeys: ALL_SMART_REC_KEYS.filter(k => !activeSetStandby.has(k)),
      timestamp: nowIso
    };
  }

  // 1. SW-420 Vibration / Impact (D9)
  const vibHealth = _extractHealthState(diagnostics, 'vibration');
  const vibOffline = _isChannelOfflineOrFaulty(vibHealth) || (telemetry.accident_detected === undefined && telemetry.vibration_raw === undefined);
  if (vibOffline) {
    pushRec({
      rec_key: 'rec:vibration:offline',
      title: 'Check Vibration Sensor Wiring',
      reason: vibHealth?.timeoutStatus || 'SW-420 vibration telemetry unavailable',
      reasonHi: 'SW-420 कंपन टेलीमेट्री उपलब्ध नहीं है',
      sensor: 'SW-420',
      pin: 'D9',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Inspect SW-420 vibration module power and pin D9 wiring connection.',
      actionHi: 'SW-420 कंपन मॉड्यूल की पावर और पिन D9 वायरिंग जाँचें।',
      weight: 65
    });
  } else if (Boolean(telemetry.accident_detected || telemetry.accidentDetected)) {
    pushRec({
      rec_key: 'rec:vibration:impact',
      title: 'Check Vehicle & Driver Condition',
      reason: 'SW-420 vibration sensor (D9) detected high mechanical impact',
      reasonHi: 'SW-420 कंपन सेंसर (D9) ने तेज़ यांत्रिक झटका/कंपन पकड़ा है',
      sensor: 'SW-420',
      pin: 'D9',
      severity: RECOMMENDATION_SEVERITY.CRITICAL,
      suggested_action: 'Halt immediately, inspect the vehicle for collision damage, and check driver safety.',
      actionHi: 'तुरंत रुकें, वाहन में संभावित टक्कर की जाँच करें और चालक की सुरक्षा सुनिश्चित करें।',
      weight: 1000,
      voiceEvent: {
        eventType: VOICE_EVENT_TYPES.VIBRATION_DETECTED,
        priority: 'CRITICAL',
        sensor: 'Vibration Detection',
        voiceText: 'Emergency! Abnormal vibration detected. Please check the vehicle.',
        voiceTextHi: 'आपातकाल! असामान्य कंपन पाया गया है। कृपया वाहन की जाँच करें।'
      }
    });
  }

  // 2. MQ-3 Alcohol Sensor (A1) — never claims breathalyzer BAC precision
  const mq3Health = _extractHealthState(diagnostics, 'mq3');
  const mq3Raw = telemetry.mq3_raw ?? telemetry.mq3Raw ?? telemetry.alcohol_value;
  const mq3Thresh = Number(thresholds.mq3 ?? 400);
  const mq3Offline = _isChannelOfflineOrFaulty(mq3Health) || (mq3Raw === null || mq3Raw === undefined);
  if (mq3Offline) {
    pushRec({
      rec_key: 'rec:mq3:offline',
      title: 'Verify MQ-3 Alcohol Sensor Connection',
      reason: mq3Health?.timeoutStatus || 'MQ-3 alcohol sensor telemetry unavailable on A1',
      reasonHi: 'पिन A1 पर MQ-3 अल्कोहल सेंसर टेलीमेट्री उपलब्ध नहीं है',
      sensor: 'MQ-3',
      pin: 'A1',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Verify MQ-3 sensor connection on A1 and allow sensor warm-up stabilization.',
      actionHi: 'पिन A1 पर MQ-3 सेंसर कनेक्शन जाँचें और सेंसर वार्म-अप सुनिश्चित करें।',
      weight: 60
    });
  } else if (Boolean(telemetry.alcohol_detected || telemetry.alcoholDetected) || Number(mq3Raw) >= mq3Thresh) {
    pushRec({
      rec_key: 'rec:mq3:alcohol',
      title: 'Do Not Drive — Alcohol Detected',
      reason: `MQ-3 alcohol sensor reading (${mq3Raw} ADC) exceeded threshold (${mq3Thresh})`,
      reasonHi: `MQ-3 अल्कोहल रीडिंग (${mq3Raw} ADC) सुरक्षा सीमा (${mq3Thresh}) से अधिक है`,
      sensor: 'MQ-3',
      pin: 'A1',
      severity: RECOMMENDATION_SEVERITY.CRITICAL,
      suggested_action: 'Do not drive. Wait for sober driver verification and re-test air clearance.',
      actionHi: 'वाहन न चलाएँ। संयमित चालक सत्यापन और सेंसर सामान्य होने की प्रतीक्षा करें।',
      weight: 950,
      voiceEvent: {
        eventType: VOICE_EVENT_TYPES.ALCOHOL_DETECTED,
        priority: 'CRITICAL',
        sensor: 'Alcohol Detection',
        triggerValue: mq3Raw,
        voiceText: 'Alcohol detected. Do not drive.',
        voiceTextHi: 'अल्कोहल पाया गया है। वाहन न चलाएँ।'
      }
    });
  }

  // 3. Eye Blink Sensor (A0)
  const eyeHealth = _extractHealthState(diagnostics, 'eye');
  const eyeRaw = telemetry.eye_raw ?? telemetry.eyeRaw ?? telemetry.eye_value;
  const eyeOffline = _isChannelOfflineOrFaulty(eyeHealth) || ((telemetry.eye_closed === null || telemetry.eye_closed === undefined) && (eyeRaw === null || eyeRaw === undefined));
  const eyeStateUp = String(telemetry.eye_state || telemetry.eye_status || telemetry?.sensors?.eye?.eyeState || '').toUpperCase();
  const closureMsVal = Number(context.eyeClosureMs ?? telemetry.eye_closure_ms ?? telemetry?.sensors?.eye?.closureMs ?? 0);
  const closureThreshMs = Number(thresholds.eyeClosureMs ?? 2500);
  const eyeThresh = Number(thresholds.eyeBlink ?? 300);
  const eyeRawClosed = eyeRaw !== null && eyeRaw !== undefined && Number.isFinite(Number(eyeRaw))
    ? (thresholds.eyeTriggerLess === false ? Number(eyeRaw) > eyeThresh : Number(eyeRaw) < eyeThresh)
    : false;
  const eyeClosed = Boolean(
    telemetry.eye_closed ||
    telemetry.eyeClosed ||
    ['CLOSED', 'PROLONGED CLOSURE'].includes(eyeStateUp) ||
    eyeRawClosed
  );
  const isEyeProlonged = eyeClosed && (eyeStateUp === 'PROLONGED CLOSURE' || closureMsVal >= closureThreshMs);
  if (eyeOffline) {
    pushRec({
      rec_key: 'rec:eye:offline',
      title: 'Check Eye Sensor Placement & Wiring',
      reason: eyeHealth?.timeoutStatus || 'Eye blink sensor telemetry unavailable on A0',
      reasonHi: 'पिन A0 पर आई ब्लिंक सेंसर सिग्नल उपलब्ध नहीं है',
      sensor: 'Eye Blink Sensor',
      pin: 'A0',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Check eye blink sensor placement near the driver and inspect pin A0 wiring.',
      actionHi: 'चालक के पास आई ब्लिंक सेंसर की स्थिति और पिन A0 की वायरिंग जाँचें।',
      weight: 55
    });
  } else if (isEyeProlonged) {
    pushRec({
      rec_key: 'rec:eye:prolonged',
      title: 'Stop Safely & Take Rest (Drowsiness)',
      reason: closureMsVal > 0
        ? `Prolonged eye closure detected (${(closureMsVal / 1000).toFixed(1)}s on A0)`
        : 'Prolonged driver eye closure detected on pin A0',
      reasonHi: closureMsVal > 0
        ? `लंबे समय तक आँखें बंद रहीं (${(closureMsVal / 1000).toFixed(1)} सेकंड)`
        : 'पिन A0 पर लंबे समय तक आँखें बंद होने का संकेत मिला',
      sensor: 'Eye Blink Sensor',
      pin: 'A0',
      severity: RECOMMENDATION_SEVERITY.CRITICAL,
      suggested_action: 'Stop safely on the roadside, take rest, and do not continue while drowsy.',
      actionHi: 'सुरक्षित स्थान पर वाहन रोकें और विश्राम लें; नींद आने पर वाहन न चलाएँ।',
      weight: 900,
      voiceEvent: {
        eventType: VOICE_EVENT_TYPES.DRIVER_DROWSINESS,
        priority: 'CRITICAL',
        sensor: 'Driver Eye Monitoring',
        voiceText: 'Driver drowsiness detected. Please stop safely and take rest.',
        voiceTextHi: 'चालक में नींद के संकेत मिले हैं। कृपया सुरक्षित रुकें और विश्राम लें।'
      }
    });
  } else if (eyeClosed) {
    pushRec({
      rec_key: 'rec:eye:closed',
      title: 'Keep Attention on the Road',
      reason: 'Eye blink sensor (A0) detected brief eye closure',
      reasonHi: 'आई ब्लिंक सेंसर (A0) ने आँखें बंद होने का संकेत पकड़ा है',
      sensor: 'Eye Blink Sensor',
      pin: 'A0',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Keep your eyes on the road and prepare to rest if fatigue continues.',
      actionHi: 'सड़क पर ध्यान रखें और थकान महसूस होने पर विश्राम के लिए रुकें।',
      weight: 740,
      voiceEvent: {
        eventType: VOICE_EVENT_TYPES.EYE_CLOSED,
        priority: 'WARNING',
        sensor: 'Driver Eye Monitoring',
        voiceText: 'Alert! Driver eyes are closed. Please stay alert.',
        voiceTextHi: 'सावधान! चालक की आँखें बंद हैं। कृपया सतर्क रहें।'
      }
    });
  }

  // 4. Ultrasonic HC-SR04 (D11 / D12)
  const usHealth = _extractHealthState(diagnostics, 'ultrasonic');
  const usObj = telemetry.ultrasonic || {};
  const usRawDist = usObj.distance_cm !== undefined ? usObj.distance_cm : telemetry.ultrasonic_distance;
  const usStatusRaw = String(usObj.status || telemetry.ultrasonic_status || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  const usNoEcho = Boolean(
    usObj.no_echo || telemetry.ultrasonic_no_echo ||
    ['NO_ECHO', 'NOECHO', 'OUT_OF_RANGE', 'OUTOFRANGE', 'TIMEOUT', 'MAX_RANGE', 'NO_TARGET', 'INVALID', 'INVALID_RANGE', 'BAD_ECHO'].includes(usStatusRaw)
  );
  const usExplicitOff = ['OFFLINE', 'DISCONNECTED', 'NOT_CONNECTED', 'NOT_CONFIGURED'].includes(usStatusRaw);
  const dangerCm = Number(thresholds.ultrasonicDangerCm ?? 30);
  const warnCm = Number(thresholds.ultrasonicWarnCm ?? 60);
  const usDistValid = (
    usRawDist !== null && usRawDist !== undefined && usRawDist !== '' && typeof usRawDist !== 'boolean' &&
    Number.isFinite(Number(usRawDist)) && (Number(usRawDist) > 0 || (Number(usRawDist) === 0 && ['CRITICAL', 'DANGER', 'WARNING'].includes(usStatusRaw))) &&
    Number(usRawDist) <= 500
  );
  const usOffline = Boolean(
    usExplicitOff ||
    (!usNoEcho && _isChannelOfflineOrFaulty(usHealth)) ||
    (!usNoEcho && !usDistValid && !usObj.connected)
  );
  if (usNoEcho) {
    pushRec({
      rec_key: 'rec:ultrasonic:no_echo',
      title: 'Ultrasonic Echo Unavailable (NO ECHO)',
      reason: 'HC-SR04 reported NO ECHO or out-of-range reading on D11/D12',
      reasonHi: 'HC-SR04 ने D11/D12 पर NO ECHO या सीमा से बाहर रीडिंग दी है',
      sensor: 'Ultrasonic Sensor',
      pin: 'D11 / D12',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Check ultrasonic alignment, ensure path is unobstructed at close range, and verify TRIG/ECHO pins if persistent.',
      actionHi: 'अल्ट्रासोनिक सेंसर की दिशा जाँचें और लगातार NO ECHO आने पर TRIG/ECHO पिन जाँचें।',
      weight: 58
    });
  } else if (usOffline) {
    pushRec({
      rec_key: 'rec:ultrasonic:offline',
      title: 'Check Ultrasonic Wiring & Connection',
      reason: usHealth?.timeoutStatus || 'Ultrasonic HC-SR04 telemetry offline or disconnected',
      reasonHi: 'अल्ट्रासोनिक HC-SR04 सेंसर ऑफ़लाइन या डिस्कनेक्ट है',
      sensor: 'Ultrasonic Sensor',
      pin: 'D11 / D12',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Check ultrasonic wiring and connection: VCC (5V), GND, TRIG (D11), and ECHO (D12).',
      actionHi: 'अल्ट्रासोनिक वायरिंग और कनेक्शन जाँचें: VCC (5V), GND, TRIG (D11), और ECHO (D12)।',
      weight: 56
    });
  } else if (usDistValid) {
    const distVal = Math.round(Number(usRawDist) * 10) / 10;
    if (distVal <= dangerCm) {
      pushRec({
        rec_key: 'rec:ultrasonic:danger',
        title: 'Stop Vehicle & Check Front Obstacle',
        reason: `HC-SR04 detected front obstacle at ${distVal} cm (CRITICAL ≤ ${dangerCm} cm)`,
        reasonHi: `HC-SR04 ने ${distVal} सेमी पर सामने अवरोध पकड़ा है (गंभीर सीमा ≤ ${dangerCm} सेमी)`,
        sensor: 'Ultrasonic Sensor',
        pin: 'D11 / D12',
        severity: RECOMMENDATION_SEVERITY.CRITICAL,
        suggested_action: 'Stop the vehicle immediately and check the front obstacle.',
        actionHi: 'वाहन तुरंत रोकें और सामने के अवरोध की जाँच करें।',
        weight: 880,
        voiceEvent: {
          eventType: VOICE_EVENT_TYPES.ULTRASONIC_DANGER,
          priority: 'CRITICAL',
          sensor: 'Obstacle Distance',
          distanceCm: distVal,
          voiceText: 'Warning! Obstacle detected very close.',
          voiceTextHi: 'चेतावनी! सामने अवरोध बहुत पास है।'
        }
      });
    } else if (distVal <= warnCm) {
      pushRec({
        rec_key: 'rec:ultrasonic:warn',
        title: 'Reduce Speed & Maintain Safe Distance',
        reason: `HC-SR04 detected front object at ${distVal} cm (WARNING ${dangerCm + 1}–${warnCm} cm)`,
        reasonHi: `HC-SR04 ने ${distVal} सेमी पर आगे वस्तु पकड़ी है (चेतावनी क्षेत्र ${dangerCm + 1}–${warnCm} सेमी)`,
        sensor: 'Ultrasonic Sensor',
        pin: 'D11 / D12',
        severity: RECOMMENDATION_SEVERITY.WARNING,
        suggested_action: 'Reduce speed and maintain safe distance from the object ahead.',
        actionHi: 'गति कम करें और आगे की वस्तु से सुरक्षित दूरी बनाए रखें।',
        weight: 720,
        voiceEvent: {
          eventType: VOICE_EVENT_TYPES.ULTRASONIC_WARNING,
          priority: 'WARNING',
          sensor: 'Obstacle Distance',
          distanceCm: distVal,
          voiceText: 'Caution! Obstacle ahead.',
          voiceTextHi: 'सावधान! आगे अवरोध है।'
        }
      });
    }
  }

  // 5. IR Obstacle Sensor (D8)
  const irHealth = _extractHealthState(diagnostics, 'ir');
  const irVal = telemetry.ir_obstacle;
  const irOffline = _isChannelOfflineOrFaulty(irHealth) || (irVal === null || irVal === undefined);
  if (irOffline) {
    pushRec({
      rec_key: 'rec:ir:offline',
      title: 'Check IR Obstacle Sensor Wiring',
      reason: irHealth?.timeoutStatus || 'IR obstacle telemetry unavailable on D8',
      reasonHi: 'पिन D8 पर IR अवरोध सेंसर सिग्नल उपलब्ध नहीं है',
      sensor: 'IR Sensor',
      pin: 'D8',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Check IR obstacle module wiring and indicator LED on pin D8.',
      actionHi: 'पिन D8 पर IR अवरोध मॉड्यूल की वायरिंग और LED जाँचें।',
      weight: 52
    });
  } else if (Number(irVal) === 1 || telemetry.irObstacle === true) {
    pushRec({
      rec_key: 'rec:ir:obstacle',
      title: 'Check Front Path Immediately',
      reason: 'IR obstacle sensor (D8) detected immediate front obstruction',
      reasonHi: 'IR अवरोध सेंसर (D8) ने तुरंत आगे अवरोध पकड़ा है',
      sensor: 'IR Sensor',
      pin: 'D8',
      severity: RECOMMENDATION_SEVERITY.CRITICAL,
      suggested_action: 'Check the front path immediately and clear the obstruction before driving.',
      actionHi: 'तुरंत आगे का रास्ता जाँचें और अवरोध हटने के बाद ही बढ़ें।',
      weight: 860,
      voiceEvent: {
        eventType: VOICE_EVENT_TYPES.OBSTACLE_DETECTED,
        priority: 'CRITICAL',
        sensor: 'IR Sensor',
        voiceText: 'Warning! Obstacle detected ahead.',
        voiceTextHi: 'चेतावनी! आगे अवरोध पाया गया है।'
      }
    });
  }

  // 6. MQ-135 Air Quality / Gas Sensor (A2)
  const mq135Health = _extractHealthState(diagnostics, 'mq135');
  const mq135Raw = telemetry.mq135_raw ?? telemetry.mq135Raw ?? telemetry.gas_value;
  const mq135Thresh = Number(thresholds.mq135 ?? 400);
  const mq135Offline = _isChannelOfflineOrFaulty(mq135Health) || (mq135Raw === null || mq135Raw === undefined);
  if (mq135Offline) {
    pushRec({
      rec_key: 'rec:mq135:offline',
      title: 'Check Gas Sensor Wiring',
      reason: mq135Health?.timeoutStatus || 'MQ-135 cabin air quality telemetry unavailable on A2',
      reasonHi: 'पिन A2 पर MQ-135 गैस सेंसर सिग्नल उपलब्ध नहीं है',
      sensor: 'MQ-135',
      pin: 'A2',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Check MQ-135 sensor power supply and analog pin A2 connection.',
      actionHi: 'MQ-135 सेंसर पावर और एनालॉग पिन A2 कनेक्शन जाँचें।',
      weight: 50
    });
  } else if (Boolean(telemetry.gas_detected || telemetry.gasDetected) || Number(mq135Raw) >= mq135Thresh) {
    pushRec({
      rec_key: 'rec:mq135:gas',
      title: 'Open Windows / Check Gas Leakage',
      reason: `MQ-135 reading (${mq135Raw} ADC) indicates elevated smoke or gas above ${mq135Thresh}`,
      reasonHi: `MQ-135 रीडिंग (${mq135Raw} ADC) सीमा ${mq135Thresh} से अधिक गैस/धुआँ दिखाती है`,
      sensor: 'MQ-135',
      pin: 'A2',
      severity: RECOMMENDATION_SEVERITY.CRITICAL,
      suggested_action: 'Open vehicle windows immediately, ventilate the cabin, and inspect for possible gas leakage.',
      actionHi: 'तुरंत खिड़कियाँ खोलें, केबिन हवादार करें और संभावित गैस रिसाव की जाँच करें।',
      weight: 840,
      voiceEvent: {
        eventType: VOICE_EVENT_TYPES.SMOKE_DETECTED,
        priority: 'CRITICAL',
        sensor: 'Air Quality Monitoring',
        triggerValue: mq135Raw,
        voiceText: 'Warning! Possible gas leakage detected.',
        voiceTextHi: 'चेतावनी! संभावित गैस रिसाव पाया गया है।'
      }
    });
  }

  // 7. L298N Motor Monitoring (D3/D4/D5) — Strictly enforce Critical Override invariant
  const hasCriticalSoFar = items.some(it => it.severity === RECOMMENDATION_SEVERITY.CRITICAL);
  const motorState = String(telemetry.motor_state || telemetry.motor_status || telemetry?.motor?.state || 'STANDBY').toUpperCase();
  const motorSpeed = Number(telemetry.motor_speed ?? telemetry?.motor?.speed ?? 0);
  const activeAlertUp = String(telemetry.alert || telemetry?.event?.active || 'NORMAL').toUpperCase();

  if (motorState === 'STOPPED' && (activeAlertUp !== 'NORMAL' || hasCriticalSoFar)) {
    pushRec({
      rec_key: 'rec:motor:stopped',
      title: 'Vehicle Stopped — Inspect Active Safety Event',
      reason: `Motor interlock active (0 PWM STOPPED; condition: ${activeAlertUp})`,
      reasonHi: `मोटर सुरक्षा इंटरलॉक सक्रिय है (0 PWM STOPPED; स्थिति: ${activeAlertUp})`,
      sensor: 'L298N Motor Control',
      pin: 'D3/D4/D5',
      severity: RECOMMENDATION_SEVERITY.CRITICAL,
      suggested_action: 'Do not override stop lock until all active critical safety hazards clear.',
      actionHi: 'जब तक सभी गंभीर सुरक्षा खतरे दूर न हों, वाहन पुनः न चलाएँ।',
      weight: 800
    });
  } else if (motorState === 'REDUCED' || (motorSpeed > 0 && motorSpeed < 120)) {
    pushRec({
      rec_key: 'rec:motor:reduced',
      title: 'Caution Mode — Proceed Carefully',
      reason: `Motor speed automatically limited (${motorSpeed} PWM caution mode)`,
      reasonHi: `मोटर गति स्वचालित रूप से सीमित है (${motorSpeed} PWM सावधानी मोड)`,
      sensor: 'L298N Motor Control',
      pin: 'GPIO 18/19/23',
      severity: RECOMMENDATION_SEVERITY.WARNING,
      suggested_action: 'Proceed carefully at reduced speed and resolve the warning condition promptly.',
      actionHi: 'कम गति से सावधानीपूर्वक चलें और चेतावनी स्थिति को शीघ्र ठीक करें।',
      weight: 680
    });
  } else if (!hasCriticalSoFar && motorState === 'STANDBY') {
    pushRec({
      rec_key: 'rec:motor:standby',
      title: 'Motor Standby — Safe Enable Required',
      reason: 'Drive motor held at 0 PWM standby at controller startup until explicitly enabled',
      reasonHi: 'सक्रिय अनुमति मिलने तक ड्राइव मोटर 0 PWM स्टैंडबाय में सुरक्षित है',
      sensor: 'L298N Motor Control',
      pin: 'GPIO 18/19/23',
      severity: RECOMMENDATION_SEVERITY.INFO,
      status: RECOMMENDATION_STATUS.ACTIVE,
      suggested_action: 'Verify all sensors are normal and click Safe Motor Enable to start drive.',
      actionHi: 'सभी सेंसर सामान्य होने की पुष्टि करें और मोटर चलाने के लिए सुरक्षित सक्रियण दबाएँ।',
      weight: 120
    });
  } else if (!hasCriticalSoFar && (motorState === 'FORWARD' || motorState === 'RUNNING' || motorSpeed >= 120)) {
    pushRec({
      rec_key: 'rec:motor:normal',
      title: 'Motor Running Normal — Continue Monitoring',
      reason: `Drive motor operating normally (${motorSpeed || 150} PWM) with no critical alerts`,
      reasonHi: `ड्राइव मोटर सामान्य रूप से चल रही है (${motorSpeed || 150} PWM) और कोई गंभीर अलर्ट नहीं है`,
      sensor: 'L298N Motor Control',
      pin: 'D3/D4/D5',
      severity: RECOMMENDATION_SEVERITY.INFO,
      status: RECOMMENDATION_STATUS.NORMAL,
      suggested_action: 'Continue normal monitoring and maintain safe road awareness.',
      actionHi: 'सामान्य निगरानी जारी रखें और सड़क सुरक्षा का पालन करें।',
      weight: 100
    });
  }

  // Ultrasonic SAFE baseline ONLY when ZERO critical conditions exist
  if (!hasCriticalSoFar && usDistValid && !usOffline && !usNoEcho && Number(usRawDist) > warnCm) {
    const safeDist = Math.round(Number(usRawDist) * 10) / 10;
    pushRec({
      rec_key: 'rec:ultrasonic:safe',
      title: 'Front Distance Safe — Continue Monitoring',
      reason: `HC-SR04 clear distance at ${safeDist} cm (> ${warnCm} cm safe threshold)`,
      reasonHi: `HC-SR04 दूरी ${safeDist} सेमी सुरक्षित है (> ${warnCm} सेमी सीमा)`,
      sensor: 'Ultrasonic Sensor',
      pin: 'D11 / D12',
      severity: RECOMMENDATION_SEVERITY.INFO,
      status: RECOMMENDATION_STATUS.NORMAL,
      suggested_action: 'Path ahead is clear; continue monitoring live telemetry.',
      actionHi: 'आगे का रास्ता साफ़ है; लाइव टेलीमेट्री की निगरानी जारी रखें।',
      weight: 90
    });
  }

  // Hard invariant guard: never emit "continue" / INFO safe advice alongside any CRITICAL condition
  const finalHasCritical = items.some(it => it.severity === RECOMMENDATION_SEVERITY.CRITICAL);
  const safeFiltered = finalHasCritical
    ? items.filter(it =>
        it.severity !== RECOMMENDATION_SEVERITY.INFO &&
        it.rec_key !== 'rec:motor:normal' &&
        it.rec_key !== 'rec:ultrasonic:safe' &&
        !/continue\s+(driving|monitoring)|normal speed|all systems normal|safe to (continue|drive)/i.test(String(it.title))
      )
    : items;

  const sorted = sortSmartRecommendations(safeFiltered);
  const activeKeySet = new Set(sorted.map(it => it.rec_key));

  return {
    isHwOnline: true,
    hasCritical: finalHasCritical,
    hasWarning: sorted.some(it => it.severity === RECOMMENDATION_SEVERITY.WARNING),
    active: sorted,
    topThree: sorted.slice(0, 3),
    resolvedKeys: ALL_SMART_REC_KEYS.filter(k => !activeKeySet.has(k)),
    timestamp: nowIso
  };
};

const translateRecommendationForLang = (rec = {}, lang = 'en') => {
  const isHi = String(lang || '').toLowerCase() === 'hi';
  if (!isHi) return rec;
  const tr = createTranslator('hi');
  return {
    ...rec,
    displayTitle: rec.titleHi || _REC_STATIC_HI_MAP[rec.title] || tr(rec.title),
    displayReason: rec.reasonHi || tr(rec.reason),
    displayAction: rec.actionHi || tr(rec.suggested_action),
    displaySensor: rec.sensorHi || _translateSensorNameVoiceHi(rec.sensor)
  };
};

// --- SHARED SINGLE-OWNER HARDWARE CONNECTION MANAGER (USB WEB SERIAL + WIFI AP) ---
class HardwareConnectionManager {
  constructor() {
    this.mode = 'USB'; // 'USB' | 'WIFI'
    this.status = 'DISCONNECTED'; // 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR'
    this.error = null;
    this.lastTelemetryAt = null;
    this.malformedCount = 0;

    // Web Serial state (strictly single-session)
    this._serialPort = null;
    this._serialReader = null;
    this._serialWriter = null;
    this._readLoopActive = false;
    this._serialDisconnectHandler = null;
    this.usbPortLabel = null;

    // Wi-Fi SoftAP polling state (strictly single-loop)
    this.wifiConfig = {
      ssid: 'DriverSafe-ESP32',
      ip: '192.168.4.1',
      pollMs: 350,
      timeoutMs: 1200
    };
    this._wifiTimer = null;
    this._wifiAbort = null;
    this._wifiInFlight = false;

    // Listeners & command ACK waiters
    this._telemetryListeners = new Set();
    this._stateListeners = new Set();
    this._pendingAckResolvers = [];
  }

  getState() {
    return {
      mode: this.mode,
      status: this.status,
      connected: this.status === 'CONNECTED',
      error: this.error,
      lastTelemetryAt: this.lastTelemetryAt,
      malformedCount: this.malformedCount,
      usbSupported: typeof navigator !== 'undefined' && Boolean(navigator.serial),
      usbPortLabel: this.usbPortLabel,
      wifiConfig: { ...this.wifiConfig }
    };
  }

  subscribeState(fn) {
    if (typeof fn !== 'function') return () => {};
    this._stateListeners.add(fn);
    fn(this.getState());
    return () => this._stateListeners.delete(fn);
  }

  subscribeTelemetry(fn) {
    if (typeof fn !== 'function') return () => {};
    this._telemetryListeners.add(fn);
    return () => this._telemetryListeners.delete(fn);
  }

  _emitState() {
    const snap = this.getState();
    this._stateListeners.forEach(fn => { try { fn(snap); } catch (e) {} });
  }

  _emitTelemetry(pkt, transport) {
    this.lastTelemetryAt = Date.now();
    this.error = null;
    if (this.status !== 'CONNECTED') {
      this.status = 'CONNECTED';
    }
    this._emitState();
    this._telemetryListeners.forEach(fn => { try { fn(pkt, transport); } catch (e) {} });
  }

  _resolveAckWaiters(pkt) {
    if (!this._pendingAckResolvers.length) return;
    const copy = this._pendingAckResolvers.splice(0, this._pendingAckResolvers.length);
    copy.forEach(res => { try { res(pkt); } catch (e) {} });
  }

  setMode(nextMode) {
    const normalized = String(nextMode || '').toUpperCase() === 'WIFI' ? 'WIFI' : 'USB';
    if (normalized === this.mode) return;
    this.disconnect();
    this.mode = normalized;
    this.error = null;
    this._emitState();
  }

  async connectUsbWebSerial() {
    if (typeof navigator === 'undefined' || !navigator.serial) {
      this.status = 'ERROR';
      this.error = 'Web Serial API is not supported in this browser. Use Chrome or Edge over localhost/HTTPS.';
      this._emitState();
      return { ok: false, message: this.error };
    }
    if (this._serialPort || this._readLoopActive) {
      return { ok: false, message: 'A Web Serial connection is already active.' };
    }

    await this.disconnect();
    this.mode = 'USB';
    this.status = 'CONNECTING';
    this.error = null;
    this._emitState();

    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      this._serialPort = port;

      const info = typeof port.getInfo === 'function' ? port.getInfo() : {};
      this.usbPortLabel = info.usbVendorId
        ? `USB VID:${info.usbVendorId.toString(16).toUpperCase()} PID:${(info.usbProductId || 0).toString(16).toUpperCase()}`
        : 'USB Serial (115200 baud)';

      this._serialDisconnectHandler = () => {
        this.error = 'ESP32 USB Serial cable disconnected.';
        this.disconnect();
      };
      if (typeof port.addEventListener === 'function') {
        port.addEventListener('disconnect', this._serialDisconnectHandler);
      }

      if (port.writable) {
        this._serialWriter = port.writable.getWriter();
      }
      this.status = 'CONNECTED';
      this._emitState();
      this._startSerialReadLoop(port);
      return { ok: true, message: 'USB Web Serial connected at 115200 baud.' };
    } catch (e) {
      this.status = 'ERROR';
      this.error = e?.message || 'Unable to open ESP32 USB Serial port.';
      await this._cleanupSerialOnly();
      this._emitState();
      return { ok: false, message: this.error };
    }
  }

  async _startSerialReadLoop(port) {
    if (!port || !port.readable) return;
    this._readLoopActive = true;
    const decoder = new TextDecoder();
    let buffer = '';
    try {
      this._serialReader = port.readable.getReader();
      while (this._readLoopActive) {
        const { value, done } = await this._serialReader.read();
        if (done) break;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || '';
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) continue;
            if (!line.startsWith('{')) continue;
            try {
              const parsed = JSON.parse(line);
              if (parsed && typeof parsed === 'object') {
                if (parsed.status === 'ok' || parsed.command) {
                  this._resolveAckWaiters(parsed);
                }
                if ('eye_raw' in parsed || 'ultrasonic_distance' in parsed || 'motor_status' in parsed || 'alert_code' in parsed) {
                  this._emitTelemetry(parsed, 'USB_WEB_SERIAL');
                }
              }
            } catch (parseErr) {
              this.malformedCount += 1;
              this._emitState();
            }
          }
        }
      }
    } catch (e) {
      if (this._readLoopActive) {
        this.status = 'ERROR';
        this.error = e?.message || 'USB Serial read interrupted.';
        this._emitState();
      }
    } finally {
      this._readLoopActive = false;
      try { if (this._serialReader) this._serialReader.releaseLock(); } catch (e) {}
      this._serialReader = null;
    }
  }

  connectWifi(opts = {}) {
    this.disconnect();
    this.mode = 'WIFI';
    this.wifiConfig = {
      ...this.wifiConfig,
      ip: String(opts.ip || this.wifiConfig.ip || '192.168.4.1').trim(),
      ssid: String(opts.ssid || this.wifiConfig.ssid || 'DriverSafe-ESP32').trim(),
      pollMs: Math.max(300, Math.min(500, Number(opts.pollMs || this.wifiConfig.pollMs || 350)))
    };
    this.status = 'CONNECTING';
    this.error = null;
    this._emitState();

    const pollOnce = async () => {
      if (this.mode !== 'WIFI' || this._wifiInFlight || this._wifiTimer === null) return;
      this._wifiInFlight = true;
      const ctrl = new AbortController();
      this._wifiAbort = ctrl;
      const timer = setTimeout(() => ctrl.abort(), this.wifiConfig.timeoutMs);
      try {
        const res = await fetch(`http://${this.wifiConfig.ip}/api/telemetry`, {
          method: 'GET',
          cache: 'no-store',
          signal: ctrl.signal
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const pkt = await res.json();
        if (!pkt || typeof pkt !== 'object') throw new Error('Invalid JSON telemetry');
        this._emitTelemetry(pkt, 'WIFI_AP');
      } catch (err) {
        const isAbort = err && err.name === 'AbortError';
        this.status = 'ERROR';
        this.error = isAbort
          ? `Wi-Fi telemetry timeout (${this.wifiConfig.ip}). Check connection to "${this.wifiConfig.ssid}".`
          : `Wi-Fi unreachable (${err?.message || 'Network error'}). Connect PC to "${this.wifiConfig.ssid}".`;
        this._emitState();
      } finally {
        clearTimeout(timer);
        this._wifiInFlight = false;
      }
    };

    this._wifiTimer = setInterval(pollOnce, this.wifiConfig.pollMs);
    pollOnce();
    return { ok: true, message: `Polling Wi-Fi AP ${this.wifiConfig.ip} every ${this.wifiConfig.pollMs} ms.` };
  }

  async _cleanupSerialOnly() {
    this._readLoopActive = false;
    try { if (this._serialReader) await this._serialReader.cancel(); } catch (e) {}
    try { if (this._serialReader) this._serialReader.releaseLock(); } catch (e) {}
    this._serialReader = null;
    try { if (this._serialWriter) await this._serialWriter.close(); } catch (e) {}
    try { if (this._serialWriter) this._serialWriter.releaseLock(); } catch (e) {}
    this._serialWriter = null;
    if (this._serialPort) {
      if (this._serialDisconnectHandler && typeof this._serialPort.removeEventListener === 'function') {
        try { this._serialPort.removeEventListener('disconnect', this._serialDisconnectHandler); } catch (e) {}
      }
      try { await this._serialPort.close(); } catch (e) {}
    }
    this._serialPort = null;
    this.usbPortLabel = null;
  }

  async disconnect() {
    if (this._wifiTimer !== null) {
      clearInterval(this._wifiTimer);
      this._wifiTimer = null;
    }
    if (this._wifiAbort) {
      try { this._wifiAbort.abort(); } catch (e) {}
      this._wifiAbort = null;
    }
    this._wifiInFlight = false;
    await this._cleanupSerialOnly();
    this.status = 'DISCONNECTED';
    this._emitState();
  }

  async sendCommand(cmdObj, waitAckMs = 1500) {
    if (!cmdObj || typeof cmdObj !== 'object') {
      return { ok: false, confirmed: false, message: 'Invalid command payload.' };
    }
    if (this.mode === 'WIFI') {
      if (this.status === 'DISCONNECTED') {
        return { ok: false, confirmed: false, message: 'Wi-Fi is disconnected.' };
      }
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1800);
      try {
        const res = await fetch(`http://${this.wifiConfig.ip}/api/command`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cmdObj),
          signal: ctrl.signal
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.status === 'error') {
          return { ok: false, confirmed: false, message: data.message || `Command failed (HTTP ${res.status})` };
        }
        return { ok: true, confirmed: true, response: data, message: `ESP32 confirmed ${cmdObj.command}` };
      } catch (e) {
        return { ok: false, confirmed: false, message: e?.message || 'Wi-Fi command failed.' };
      } finally {
        clearTimeout(timer);
      }
    }

    // USB Web Serial
    if (!this._serialWriter || this.status !== 'CONNECTED') {
      return { ok: false, confirmed: false, message: 'USB Web Serial is not connected.' };
    }
    try {
      const ackPromise = new Promise((resolve) => {
        const t = setTimeout(() => resolve(null), waitAckMs);
        this._pendingAckResolvers.push((pkt) => {
          clearTimeout(t);
          resolve(pkt);
        });
      });
      const encoded = new TextEncoder().encode(JSON.stringify(cmdObj) + '\n');
      await this._serialWriter.write(encoded);
      const ack = await ackPromise;
      if (ack && ack.status === 'ok') {
        return { ok: true, confirmed: true, response: ack, message: `ESP32 confirmed ${cmdObj.command}` };
      }
      return { ok: true, confirmed: false, message: 'Command sent over USB; awaiting telemetry confirmation.' };
    } catch (e) {
      return { ok: false, confirmed: false, message: e?.message || 'USB command write failed.' };
    }
  }
}

const hardwareManager = new HardwareConnectionManager();

const _driverSafeCoreRoot = typeof window !== 'undefined' ? window : globalThis;
_driverSafeCoreRoot.DriverSafeCore = {
  HardwareConnectionManager,
  hardwareManager,
  TRANSLATIONS,
  _DYNAMIC_HI_RULES,
  createTranslator,
  applyThemeToDocument,
  BuzzerSynth,
  buzzerAudio,
  VOICE_EVENT_TYPES,
  classifyVoiceEventType,
  buildAlertVoiceAnnouncement,
  AlertVoiceAnnouncer,
  alertVoiceAnnouncer,
  RECOMMENDATION_SEVERITY,
  RECOMMENDATION_STATUS,
  ALL_SMART_REC_KEYS,
  sortSmartRecommendations,
  evaluateSmartRecommendations,
  translateRecommendationForLang,
  STATUS_STATES,
  statusColors,
  SENSOR_THRESHOLD_REGISTRY,
  SENSOR_HEALTH_STATES,
  HEALTH_STATE_COLOR_MAP,
  SENSOR_HEALTH_DEFINITIONS,
  validateSensorChannelValue,
  evaluateSensorHealth,
  evaluateAllSensorsHealth,
  evaluateArduinoStatus,
  getSensorStatus,
  getOverallSafetyStatus,
  HISTORY_MAX_SAMPLES,
  appendBoundedSample,
  computeNormalizedPercent,
  buildPacketSignature,
  isReducedMotionPreferred,
  ALERT_PRIORITY_ORDER,
  classifyAlertPriority,
  compareAlertsByPriority,
  sortAlertsByPriority,
  normalizeAlertRecord,
  shouldEmitTransitionAlert,
  mapSmsDeliveryUiState,
  getSmsStatusBadgeMeta,
  formatUserFriendlyError,
  formatSafetyConditionLabel,
  formatFriendlyReason,
  formatSensorLabel,
  validateImageFileClient,
  formatRegistrationDate,
  getOperatorAssignmentMeta
};
