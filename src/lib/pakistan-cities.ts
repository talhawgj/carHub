/** Cities and major towns of Pakistan, grouped by province / territory. */
export const PAKISTAN_CITIES: Record<string, string[]> = {
  'Islamabad Capital Territory': ['Islamabad'],
  Punjab: [
    'Ahmedpur East', 'Alipur', 'Arifwala', 'Attock', 'Bahawalnagar', 'Bahawalpur', 'Bhakkar', 'Burewala', 'Chakwal',
    'Chichawatni', 'Chiniot', 'Chishtian', 'Daska', 'Dera Ghazi Khan', 'Dinga', 'Faisalabad', 'Fateh Jang', 'Ferozewala',
    'Ghakhar Mandi', 'Gojra', 'Gujranwala', 'Gujrat', 'Hafizabad', 'Haroonabad', 'Hasilpur', 'Jaranwala', 'Jatoi', 'Jhang',
    'Jhelum', 'Kabirwala', 'Kamalia', 'Kamoke', 'Kasur', 'Khanewal', 'Khanpur', 'Kharian', 'Khushab', 'Kot Addu', 'Lahore',
    'Layyah', 'Lodhran', 'Mailsi', 'Mandi Bahauddin', 'Mian Channu', 'Mianwali', 'Multan', 'Muridke', 'Muzaffargarh',
    'Narowal', 'Nankana Sahib', 'Okara', 'Pakpattan', 'Pattoki', 'Pindi Bhattian', 'Rahim Yar Khan', 'Rajanpur', 'Rawalpindi',
    'Sadiqabad', 'Sahiwal', 'Samundri', 'Sargodha', 'Sheikhupura', 'Sialkot', 'Sambrial', 'Taxila', 'Toba Tek Singh',
    'Vehari', 'Wah Cantonment', 'Wazirabad', 'Murree',
  ],
  Sindh: [
    'Badin', 'Dadu', 'Daharki', 'Ghotki', 'Hyderabad', 'Jacobabad', 'Jamshoro', 'Kandhkot', 'Karachi', 'Kashmore', 'Khairpur',
    'Larkana', 'Mirpur Khas', 'Mithi', 'Moro', 'Naushahro Feroze', 'Nawabshah (Shaheed Benazirabad)', 'Rohri', 'Sanghar',
    'Shahdadkot', 'Shikarpur', 'Sukkur', 'Tando Adam', 'Tando Allahyar', 'Tando Muhammad Khan', 'Thatta', 'Umerkot',
  ],
  'Khyber Pakhtunkhwa': [
    'Abbottabad', 'Bannu', 'Batkhela', 'Charsadda', 'Chitral', 'Dera Ismail Khan', 'Hangu', 'Haripur', 'Karak', 'Kohat',
    'Lakki Marwat', 'Mansehra', 'Mardan', 'Mingora (Swat)', 'Nowshera', 'Peshawar', 'Swabi', 'Tank', 'Timergara', 'Dir',
    'Parachinar', 'Kohistan', 'Shangla', 'Buner', 'Mohmand', 'Bajaur', 'Khyber', 'Landi Kotal', 'Miranshah', 'Wana',
  ],
  Balochistan: [
    'Chaman', 'Dera Bugti', 'Gwadar', 'Hub', 'Jaffarabad', 'Kalat', 'Khuzdar', 'Loralai', 'Mastung', 'Nushki', 'Panjgur',
    'Pasni', 'Quetta', 'Sibi', 'Turbat', 'Usta Muhammad', 'Zhob', 'Ziarat', 'Lasbela (Uthal)', 'Dalbandin', 'Kharan',
  ],
  'Azad Jammu & Kashmir': ['Muzaffarabad', 'Mirpur', 'Kotli', 'Bhimber', 'Rawalakot', 'Bagh', 'Neelum', 'Sudhnoti'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza (Karimabad)', 'Chilas', 'Ghanche (Khaplu)', 'Astore', 'Ghizer (Gahkuch)'],
};

export interface CityOption { value: string; label: string; group: string }

/** Flat option list for <Select>, grouped by province, A–Z within each (Islamabad first). */
export const CITY_OPTIONS: CityOption[] = Object.entries(PAKISTAN_CITIES).flatMap(([group, cities]) =>
  [...cities].sort((a, b) => a.localeCompare(b)).map((c) => ({ value: c, label: c, group }))
);

export const ALL_CITIES: string[] = CITY_OPTIONS.map((o) => o.value);
