import React, { useState, useEffect, useMemo, useRef, createContext, useContext } from 'react';
import {
  BookOpen, LayoutDashboard, FileText, ClipboardCheck, CalendarCheck,
  MessageSquare, Award, Users, Settings, LogOut, Menu, X, Bell,
  ChevronRight, ChevronLeft, CheckCircle2, AlertCircle, Clock, Play,
  Download, Upload, Plus, Edit3, Trash2, Search, Filter, Eye, EyeOff,
  Lock, Unlock, Pin, Video, ExternalLink, Copy, Check, RefreshCw,
  BarChart3, Calculator, Send, Sparkles, FileSpreadsheet, Flag,
  UserCheck, Printer, RotateCcw, ChevronDown, Activity, ShieldCheck
} from 'lucide-react';

/* ==========================================================================
   1. THEME & CONSTANTS (Modern Industrial Tech & Precision Blueprint)
   ========================================================================== */
const THEME = {
  navy: '#0B2545',
  orange: '#F97316',
  cyan: '#06B6D4',
  amber: '#FACC15',
  emerald: '#10B981',
  coral: '#EF4444',
  bg: '#F4F7FB',
};

const CONSTANTS = {
  STORAGE_KEY: 'qclearn_tp_v2_db',
  VERSION: '2.1.0',
  DEFAULT_PLATFORM_NAME: 'QC-Learn TP',
  SUBTITLE: 'LMS Matematika Terapan SMK — Teknik Pemesinan',
  MATERI: 'Galat dan Kesalahan Pengukuran',
  FASE: 'Fase E / Kelas X (1 × 2 JP @ 45 menit)',
  PENDEKATAN: 'Deep Learning (Mindful, Meaningful, Joyful) & PBL-TPACK',
  DEFAULT_STUDENT_PASSWORD: 'muridteknikpemesinan123',
  DEFAULT_PRETEST_URL: 'https://forms.gle/K2TGQmSwGug88bNJ9',
  CLASSES: ['X TP 1', 'X TP 2'],
  WEIGHTS: {
    tugas: 0.3,
    sumatif: 0.7,
  },
};

/* ==========================================================================
   2. SEED DATA (1 Admin, 1 Pengajar, 0 Murid Awal, Naskah Soal Persis)
   ========================================================================== */
const createInitialDB = () => {
  const now = new Date();
  const dueIso = new Date(now.getTime() + 3 * 86400000).toISOString().slice(0, 16);

  return {
    settings: {
      platformName: CONSTANTS.DEFAULT_PLATFORM_NAME,
      schoolName: 'SMK Negeri Teknik Pemesinan',
      academicYear: '2026/2027 — Semester Ganjil',
      studentPassword: CONSTANTS.DEFAULT_STUDENT_PASSWORD,
      preTestUrl: CONSTANTS.DEFAULT_PRETEST_URL,
      activeLessonSession: true,
      passingScore: 75,
      certMinProgress: 80,
      releaseGrades: false, // Default OFF: kunci & pembahasan terkunci di sisi murid
      virtualClass: {
        title: 'Sesi Sinkronus: Bedah Kasus Inspeksi QC Poros CNC',
        facilitator: 'Ir. Hendra Wijaya, M.T.',
        schedule: 'Rabu, 08:00 – 09:30 WIB',
        status: 'Aktif',
        meetingUrl: 'https://meet.google.com/qc-learn-tp-cnc',
        platform: 'Google Meet',
      },
    },
    classes: [
      { id: 'X TP 1', name: 'X TP 1', room: 'Lab Metrologi & CNC 1', homeroom: 'Ir. Hendra Wijaya, M.T.' },
      { id: 'X TP 2', name: 'X TP 2', room: 'Lab Metrologi & CNC 2', homeroom: 'Drs. Agus Supriyadi' },
    ],
    // Hanya 1 Admin dan 1 Pengajar di seed awal (0 Murid)
    users: [
      {
        id: 'admin-1',
        name: 'Budi Santoso, S.Kom',
        email: 'admin@qclearn.id',
        password: 'admin123',
        role: 'admin',
        classId: 'Manajemen',
        active: true,
        avatarInitials: 'BS',
      },
      {
        id: 'guru-1',
        name: 'Ir. Hendra Wijaya, M.T.',
        email: 'guru@qclearn.id',
        password: 'guru123',
        role: 'guru',
        classId: 'X TP 1 & X TP 2',
        active: true,
        avatarInitials: 'HW',
      },
    ],
    // Kosong di awal — terisi otomatis saat murid login mandiri
    students: [],
    // Peta progres pengerjaan per studentId (real-time live tracking)
    summativeAttempts: {},
    dailyQuizAttempts: {},
    assignmentSubmissions: {},
    attendance: {},
    materials: [
      {
        id: 'mod-1',
        title: 'Modul Ajar Utama: Galat dan Kesalahan Pengukuran',
        category: 'Modul Utama',
        type: 'modul',
        duration: '20 Menit',
        sourceLabel: 'Google Docs',
        externalUrl: 'https://docs.google.com/document/d/1fV_9lDZTWj6GYktqFodRcnR0cNLlFhYWaVud1MUMqJg/edit?tab=t.0',
        isCustomEdited: false,
        summary: 'Dokumen lengkap Fase E (1 × 2 JP) mencakup tujuan Deep Learning (Mindful, Meaningful, Joyful), sintaks PBL, dan peta konsep metrologi pemesinan.',
      },
      {
        id: 'mod-2',
        title: 'Bahan Ajar: Galat dan Kesalahan Pengukuran',
        category: 'Referensi Teknis',
        type: 'slides',
        duration: '15 Menit',
        sourceLabel: 'Canva PPt',
        externalUrl: 'https://canva.link/bahanajar-galat-pengukuran-teknik',
        isCustomEdited: false,
        summary: 'Bahan ajar presentasi (PPt_Galat dan Kesalahan SMK) berisi tujuan pembelajaran, pertanyaan pemantik, 5 rumus inti (SM, BA, BB, SR, %K, Toleransi, Jumlah & Selisih dua pengukuran), serta cheat sheet.',
        pdfSummary: {
          objectives: [
            'Murid dapat menganalisis ketelitian pengukuran.',
            'Murid dapat menentukan salah mutlak, salah relatif, persentase kesalahan, dan batas toleransi.',
            'Murid dapat menyelesaikan masalah kontekstual Quality Control Teknik Pemesinan secara tepat dan kritis.',
          ],
          triggers: [
            'Sebuah gambar teknik meminta diameter poros bubut 25,00 ± 0,05 mm. Apakah penggaris biasa dapat dipercaya untuk meloloskan komponen tersebut? Mengapa?',
            'Manakah yang lebih teliti: mengukur panjang meja kerja 200 cm (SM = 0,5 cm) atau diameter baut 10 mm (SM = 0,05 mm)?',
          ],
          cheatSheet: [
            { num: '01', name: 'Salah Mutlak (SM)', formula: 'SM = 1/2 × SPT', note: 'Setengah dari nilai skala terkecil yang dapat dibaca pada alat ukur.' },
            { num: '02', name: 'Batas Atas (BA) & Batas Bawah (BB)', formula: 'BA = Hasil Ukur + SM  |  BB = Hasil Ukur − SM', note: 'Rentang interval hasil pengukuran yang sebenarnya.' },
            { num: '03', name: 'Salah Relatif (SR) & % Kesalahan (%K)', formula: 'SR = SM / Hasil Ukur  |  %K = SR × 100%', note: 'Semakin kecil %K, semakin teliti pengukuran.' },
            { num: '04', name: 'Toleransi (T)', formula: 'T = BA − BB = 2 × SM', note: 'Selisih antara ukuran maksimum dan minimum yang diizinkan gambar teknik.' },
            { num: '05', name: 'Jumlah & Selisih Dua Pengukuran', formula: 'Jumlah Maks = BA₁ + BA₂; Min = BB₁ + BB₂\nSelisih Maks = BA₁ − BB₂; Min = BB₁ − BA₂', note: 'Perhatikan pasangan silang pada pengurangan!' },
          ],
        },
      },
      {
        id: 'mod-3',
        title: 'LKM Inspeksi Kualitas Poros CNC (Ø 25,00 ± 0,05 mm)',
        category: 'Lembar Kerja (PBL)',
        type: 'lkm',
        duration: '25 Menit',
        sourceLabel: 'Canva LKM',
        externalUrl: 'https://canva.link/lkm-galat-kesalahan-smk-program-keahlian-teknik',
        isCustomEdited: false,
        summary: 'Lembar kerja murid (LKM Inspeksi Kualitas Poros CNC) studi kasus kontrol kualitas poros baja hasil pembubutan CNC lengkap dengan Tabel 1 eksplorasi alat ukur, Tabel 2 keputusan 4 sampel, dan rumus logika Excel.',
        lkmSummary: {
          scenario: 'Bengkel Teknik Pemesinan menerima pesanan poros baja dengan spesifikasi gambar teknik diameter 25,00 ± 0,05 mm (BB = 24,95 mm; BA = 25,05 mm). Tim inspeksi diminta menguji tiga alat ukur berbeda pada benda kerja yang sama dan mengevaluasi 4 sampel produksi menggunakan Microsoft Excel / Google Sheets.',
          formula: '=IF(AND(B2>=24.95; B2<=25.05); "PASS"; "REJECT")',
          steps: [
            'Buka Simulasi Alat Ukur Virtual (Mistar 1 mm, Jangka Sorong 0,05 mm, Mikrometer Sekrup 0,01 mm) dan ukur diameter poros uji sebesar 25,00 mm.',
            'Buat tabel di Spreadsheet sesuai format Tabel 1, lalu masukkan rumus otomatis untuk menghitung SM, BA, BB, SR, dan %K.',
            'Gunakan fungsi logika Excel/Sheets di bawah ini untuk mengevaluasi 4 sampel poros pada Tabel 2.',
          ],
          table1: [
            { tool: 'Mistar Baja (Contoh)', hp: '25', spt: '1', sm: '0,5', range: '24,5 – 25,5', sr: '0,02', k: '2,00%' },
            { tool: 'Jangka Sorong', hp: '25,00', spt: '0,05', sm: '', range: '', sr: '', k: '' },
            { tool: 'Mikrometer Sekrup', hp: '25,00', spt: '0,01', sm: '', range: '', sr: '', k: '' },
          ],
          table2: [
            { code: 'Poros-01', hp: '25,04' },
            { code: 'Poros-02', hp: '24,94' },
            { code: 'Poros-03', hp: '25,00' },
            { code: 'Poros-04', hp: '25,07' },
          ],
        },
      },
      {
        id: 'mod-4',
        title: 'Video Pembelajaran: Akurasi, Presisi & Otomasi QC Excel',
        category: 'Video Interaktif',
        type: 'video',
        duration: '12 Menit',
        sourceLabel: 'Video',
        externalUrl: '',
        isCustomEdited: false,
        summary: 'Video demonstrasi pembacaan jangka sorong, mikrometer sekrup, zero error, dan pembuatan rumus PASS/REJECT di spreadsheet.',
        segments: [
          { time: '00:00', title: 'Mindful: Mengapa Toleransi 0,05 mm Sangat Krusial?' },
          { time: '02:30', title: 'Pembacaan Jangka Sorong & Mikrometer Sekrup' },
          { time: '06:15', title: 'Menghitung SM, SR, dan Persentase Kesalahan (%K)' },
          { time: '09:40', title: 'Otomasi Inspeksi QC dengan Rumus IF & AND di Excel' },
        ],
      },
      {
        id: 'mod-5',
        title: 'Tautan Bacaan & Alat Digital (Simulasi Virtual & Kalkulator)',
        category: 'Laboratorium Virtual',
        type: 'tool',
        duration: '15 Menit',
        sourceLabel: 'Alat Digital',
        externalUrl: '',
        isCustomEdited: false,
        summary: 'Akses simulasi Jangka Sorong/Mikrometer Virtual, GeoGebra, Template Google Sheets, serta Kalkulator Live Galat & Toleransi.',
        links: [
          { label: 'Simulasi Jangka Sorong Virtual (Stefanelli)', url: 'https://www.stefanelli.eng.br/en/virtual-vernier-caliper-simulator-05-millimeter/' },
          { label: 'Simulasi Mikrometer Sekrup 0,01 mm', url: 'https://www.stefanelli.eng.br/en/virtual-micrometer-hundredths-millimeter-simulator/' },
          { label: 'GeoGebra — Visualisasi Interval Toleransi', url: 'https://www.geogebra.org/' },
          { label: 'Template Google Sheets Inspeksi QC', url: 'https://sheets.google.com/' },
        ],
      },
    ],
    dailyQuiz: [
      {
        id: 'dq-1',
        question: 'Sebuah jangka sorong memiliki satuan pengukuran terkecil (SPT) = 0,05 mm. Berapakah besar Salah Mutlak (SM) dari alat ukur tersebut?',
        options: ['0,05 mm', '0,025 mm', '0,5 mm', '0,01 mm'],
        correctIndex: 1,
        explanation: 'SM = ½ × SPT = ½ × 0,05 mm = 0,025 mm.',
      },
      {
        id: 'dq-2',
        question: 'Pada gambar teknik tertulis ukuran poros 30,00 ± 0,04 mm. Berapakah batas bawah (BB) dan batas atas (BA) poros tersebut?',
        options: ['29,96 mm dan 30,04 mm', '29,98 mm dan 30,02 mm', '29,92 mm dan 30,08 mm', '30,00 mm dan 30,04 mm'],
        correctIndex: 0,
        explanation: 'BB = 30,00 − 0,04 = 29,96 mm; BA = 30,00 + 0,04 = 30,04 mm.',
      },
    ],
    summativeExam: {
      title: 'Asesmen Sumatif: Galat dan Kesalahan Pengukuran',
      durationMinutes: 30,
      totalPoints: 100,
      mcPoints: 80,
      essayPoints: 20,
      partA: [
        {
          id: 1,
          level: 'Level C4 — Analisis Batas & Toleransi',
          points: 20,
          question: 'Gambar teknik sebuah poros mencantumkan ukuran 40,00 ± 0,05 mm. Manakah pernyataan yang tepat mengenai batas bawah (BB), batas atas (BA), dan besar toleransi totalnya?',
          options: [
            { key: 'A', text: 'BB = 39,95 mm; BA = 40,05 mm; Toleransi = 0,05 mm' },
            { key: 'B', text: 'BB = 39,90 mm; BA = 40,10 mm; Toleransi = 0,20 mm' },
            { key: 'C', text: 'BB = 39,95 mm; BA = 40,05 mm; Toleransi = 0,10 mm' },
            { key: 'D', text: 'BB = 40,00 mm; BA = 40,05 mm; Toleransi = 0,05 mm' },
          ],
          correctKey: 'C',
          explanation: 'BB = 40,00 − 0,05 = 39,95 mm; BA = 40,00 + 0,05 = 40,05 mm; Toleransi = BA − BB = 40,05 − 39,95 = 0,10 mm.',
        },
        {
          id: 2,
          level: 'Level C5 — Evaluasi Ketelitian via Salah Relatif',
          points: 20,
          question: 'Seorang murid mengukur panjang meja kerja sebesar 200 cm dengan mistar (SPT = 1 cm) dan mengukur diameter baut sebesar 10 mm dengan alat ukur berketelitian SPT = 0,1 mm. Berdasarkan persentase kesalahan (%K), manakah kesimpulan yang tepat?',
          options: [
            { key: 'A', text: 'Pengukuran meja kerja lebih teliti karena %K = 0,25% lebih kecil daripada baut (%K = 0,50%)' },
            { key: 'B', text: 'Pengukuran baut lebih teliti karena SM = 0,05 mm lebih kecil daripada SM meja (0,5 cm)' },
            { key: 'C', text: 'Kedua pengukuran sama telitinya karena keduanya memiliki %K sebesar 0,50%' },
            { key: 'D', text: 'Pengukuran baut lebih teliti karena menggunakan satuan milimeter' },
          ],
          correctKey: 'A',
          explanation: 'Meja: SM = 0,5 cm → %K = (0,5 / 200) × 100% = 0,25%. Baut: SM = 0,05 mm → %K = (0,05 / 10) × 100% = 0,50%. Karena 0,25% < 0,50%, pengukuran meja lebih teliti.',
        },
        {
          id: 3,
          level: 'Level C4 — Penjumlahan Dua Hasil Pengukuran',
          points: 20,
          question: 'Dua plat besi akan disambung memanjang dengan pengelasan. Hasil ukur masing-masing plat adalah 12,4 cm dan 8,6 cm (keduanya diukur dengan ketelitian SPT = 0,1 cm). Panjang minimum dan panjang maksimum hasil penyambungan tersebut berturut-turut adalah...',
          options: [
            { key: 'A', text: '20,95 cm dan 21,05 cm' },
            { key: 'B', text: '20,90 cm dan 21,10 cm' },
            { key: 'C', text: '20,80 cm dan 21,20 cm' },
            { key: 'D', text: '21,00 cm dan 21,10 cm' },
          ],
          correctKey: 'B',
          explanation: 'SM = ½ × 0,1 = 0,05 cm. Plat 1: [12,35; 12,45], Plat 2: [8,55; 8,65]. Panjang min = 12,35 + 8,55 = 20,90 cm; Panjang maks = 12,45 + 8,65 = 21,10 cm.',
        },
        {
          id: 4,
          level: 'Level C4 — Analisis Akurasi vs. Presisi',
          points: 20,
          question: 'Poros standar kalibrasi berdiameter sebenarnya 25,00 mm diukur 3 kali dengan mikrometer menghasilkan data 24,10 mm; 24,11 mm; dan 24,10 mm. Evaluasi yang tepat terhadap kondisi mikrometer tersebut adalah...',
          options: [
            { key: 'A', text: 'Akurat dan presisi karena ketiga hasil ukur hampir identik' },
            { key: 'B', text: 'Akurat tetapi tidak presisi karena masih mendekati 25 mm' },
            { key: 'C', text: 'Presisi tetapi tidak akurat karena data mengumpul rapat namun menyimpang jauh dari 25,00 mm' },
            { key: 'D', text: 'Tidak akurat dan tidak presisi karena hasilnya di bawah 25 mm' },
          ],
          correctKey: 'C',
          explanation: 'Sebaran data sangat rapat (selisih hanya 0,01 mm → presisi tinggi), tetapi jauh dari nilai benar 25,00 mm (tidak akurat, indikasi zero error).',
        },
      ],
      partB: {
        id: 5,
        level: 'Level C5 — Evaluasi Inspeksi QC Poros Bubut',
        points: 20,
        context: 'Bengkel Teknik Pemesinan menetapkan spesifikasi diameter poros 25,00 ± 0,05 mm. Sebuah poros diukur menghasilkan 25,00 mm menggunakan Jangka Sorong (SPT = 0,05 mm) dan Mikrometer Sekrup (SPT = 0,01 mm).',
        sub51: {
          title: 'Sub-soal 5.1 (Bobot: 10 Poin)',
          prompt: 'Hitunglah SM, SR, dan %K untuk masing-masing alat ukur tersebut!',
          rubric: '(1) Jangka Sorong: SM = 0,025 mm; SR = 0,001; %K = 0,10%. Mikrometer Sekrup: SM = 0,005 mm; SR = 0,0002; %K = 0,02%. (Maks. 10 poin: 5 poin per alat ukur lengkap SM, SR, %K).',
          maxPoints: 10,
        },
        sub52: {
          title: 'Sub-soal 5.2 (Bobot: 10 Poin)',
          prompt: 'Jika dua sampel poros produksi terukur 25,04 mm dan 24,94 mm, tentukan status (PASS/REJECT) masing-masing sampel beserta alasan matematisnya!',
          rubric: '(2) Rentang terima: BB = 24,95 mm dan BA = 25,05 mm. Sampel 25,04 mm → PASS (berada dalam rentang 24,95–25,05 mm). Sampel 24,94 mm → REJECT (di bawah BB 24,95 mm). (Maks. 10 poin: 5 poin per sampel beserta alasan).',
          maxPoints: 10,
        },
      },
    },
    assignments: [
      {
        id: 'asg-1',
        title: 'Unggah Spreadsheet LKM Inspeksi QC Poros CNC',
        description: 'Selesaikan tabel pengujian poros Ø 25,00 ± 0,05 mm pada Microsoft Excel atau Google Sheets. Gunakan rumus otomatis berikut untuk menentukan status PASS/REJECT:',
        formula: '=IF(AND(B2>=24.95; B2<=25.05); "PASS"; "REJECT")',
        dueDate: dueIso,
        allowedTypes: '.xlsx, .pdf, .jpg, .png',
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Selamat Datang di Pembelajaran Galat & Kesalahan Pengukuran',
        content: 'Silakan mulai dari mengisi Asesmen Diagnostik (Pre-Test), mempelajari seluruh materi & slide, mengerjakan Tugas LKM, lalu menyelesaikan Asesmen Sumatif (30 menit).',
        author: 'Ir. Hendra Wijaya, M.T.',
        pinned: true,
        createdAt: 'Hari ini',
      },
    ],
    forumTopics: [
      {
        id: 'top-1',
        title: 'Perbedaan akurasi vs. presisi pada pembacaan mikrometer sekrup',
        category: 'Alat Ukur',
        authorName: 'Ir. Hendra Wijaya, M.T.',
        authorRole: 'guru',
        authorClass: 'Pengajar',
        createdAt: 'Topik Pemantik',
        content: 'Jika sebuah mikrometer mengukur poros standar 25,00 mm dan menghasilkan 24,10; 24,11; dan 24,10 mm, menurut kalian bagaimana kondisi akurasi dan presisi alat tersebut?',
        solved: false,
        replies: [],
      },
      {
        id: 'top-2',
        title: 'Cara mengatasi error koma/titik rumus IF di Excel/Google Sheets',
        category: 'Excel/Sheets',
        authorName: 'Budi Santoso, S.Kom',
        authorRole: 'admin',
        authorClass: 'Admin',
        createdAt: 'Panduan Teknis',
        content: 'Jika rumus =IF(AND(B2>=24.95; B2<=25.05); "PASS"; "REJECT") memunculkan error, sesuaikan pemisah argumen (; atau ,) serta tanda desimal (. atau ,) mengikuti bahasa Excel/Sheets di perangkat kalian.',
        solved: true,
        replies: [],
      },
    ],
    activityLogs: [],
  };
};

/* ==========================================================================
   3. STORAGE SERVICE (localStorage qclearn_tp_v2_db + Cross-Tab Sync)
   ========================================================================== */
const storageService = {
  /**
   * Memuat database dari localStorage sekaligus melakukan migrasi otomatis
   * untuk item materi default (mod-1, mod-2, mod-3) apabila belum diedit manual
   * oleh Pengajar/Admin (isCustomEdited !== true), tanpa menghapus data murid.
   */
  loadDB() {
    try {
      const raw = localStorage.getItem(CONSTANTS.STORAGE_KEY);
      if (!raw) {
        const seed = createInitialDB();
        this.saveDB(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      const seed = createInitialDB();
      const seedDefaultIds = ['mod-1', 'mod-2', 'mod-3', 'mod-4', 'mod-5'];
      const currentMats = Array.isArray(parsed.materials) ? parsed.materials : [];
      const hasNewIds = currentMats.some((m) => m.id === 'mod-1' || m.id === 'mod-2' || m.id === 'mod-3');

      if (!hasNewIds) {
        parsed.materials = seed.materials;
        this.saveDB(parsed);
      } else {
        let changed = false;
        const merged = currentMats.map((m) => {
          if (seedDefaultIds.includes(m.id) && !m.isCustomEdited) {
            const fresh = seed.materials.find((sm) => sm.id === m.id);
            if (fresh && (m.title !== fresh.title || m.externalUrl !== fresh.externalUrl || !m.pdfSummary && fresh.pdfSummary || !m.lkmSummary && fresh.lkmSummary)) {
              changed = true;
              return fresh;
            }
          }
          return m;
        });
        if (changed) {
          parsed.materials = merged;
          this.saveDB(parsed);
        }
      }
      return parsed;
    } catch (e) {
      console.error('loadDB error:', e);
      return createInitialDB();
    }
  },

  /**
   * Menyimpan database ke localStorage.
   * Untuk migrasi cloud, ganti dengan `setDoc` / `upsert`.
   */
  saveDB(db) {
    try {
      localStorage.setItem(CONSTANTS.STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('saveDB error:', e);
    }
  },

  resetDB() {
    const seed = createInitialDB();
    this.saveDB(seed);
    return seed;
  },

  subscribeChanges(callback) {
    const handler = (e) => {
      if (e.key === CONSTANTS.STORAGE_KEY && e.newValue) {
        try {
          callback(JSON.parse(e.newValue));
        } catch (err) {
          console.error('sync parse error:', err);
        }
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },
};

/* ==========================================================================
   4. SECURITY HELPERS (Sanitasi Soal Ujian di Sisi Murid)
   ========================================================================== */
/**
 * Saat ujian berlangsung dan sebelum Pengajar mengaktifkan sakelar rilis nilai,
 * kunci jawaban, pembahasan PG, dan rubrik uraian Bagian B TIDAK dikirim ke UI murid.
 */
function getSanitizedExamForStudent(exam, isReleased) {
  return {
    ...exam,
    partA: exam.partA.map((q) => {
      if (isReleased) return q;
      const { correctKey, explanation, ...safe } = q;
      return safe;
    }),
    partB: {
      ...exam.partB,
      sub51: isReleased
        ? exam.partB.sub51
        : { title: exam.partB.sub51.title, prompt: exam.partB.sub51.prompt, maxPoints: exam.partB.sub51.maxPoints },
      sub52: isReleased
        ? exam.partB.sub52
        : { title: exam.partB.sub52.title, prompt: exam.partB.sub52.prompt, maxPoints: exam.partB.sub52.maxPoints },
    },
  };
}

/* ==========================================================================
   5. HELPER FUNGSI & KALKULASI
   ========================================================================== */
const formatTimeWIB = (iso) => {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
  } catch {
    return '-';
  }
};

const formatDateTime = (iso) => {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    }) + ' WIB';
  } catch {
    return '-';
  }
};

const formatTimer = (sec) => {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
};

const getInitials = (name = 'M') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'M';

const getRoleLabel = (role) => {
  if (role === 'admin') return 'Admin';
  if (role === 'guru') return 'Pengajar';
  return 'Murid';
};

const getRoleBadgeClass = (role) => {
  if (role === 'admin') return 'bg-purple-100 text-purple-800 border-purple-200';
  if (role === 'guru') return 'bg-cyan-100 text-cyan-800 border-cyan-200';
  return 'bg-orange-100 text-orange-800 border-orange-200';
};

const isEssayAnswered = (ea = {}) => {
  const has51 = Boolean(
    ea.s5_1_js_sm?.trim() || ea.s5_1_js_sr?.trim() || ea.s5_1_js_k?.trim() ||
    ea.s5_1_ms_sm?.trim() || ea.s5_1_ms_sr?.trim() || ea.s5_1_ms_k?.trim() ||
    ea.s5_1_text?.trim()
  );
  const has52 = Boolean(ea.s5_2_s1_status || ea.s5_2_s2_status || ea.s5_2_reason?.trim());
  return { has51, has52, any: has51 || has52 };
};

const computeStudentMetrics = (student, db) => {
  const totalMaterials = Math.max(1, (db.materials || []).length);
  const doneCount = (student.completedModules || []).filter((id) =>
    (db.materials || []).some((m) => m.id === id)
  ).length;
  const progressPct = Math.round((doneCount / totalMaterials) * 100);

  const lkmSub = db.assignmentSubmissions?.[`asg-1_${student.id}`] || null;
  const lkmScore = lkmSub && typeof lkmSub.score === 'number' ? lkmSub.score : null;

  const attempt = db.summativeAttempts?.[student.id] || null;
  const quizAttempt = db.dailyQuizAttempts?.[student.id] || null;
  const att = db.attendance?.[student.id] || null;

  const sumatifA = attempt && attempt.status !== 'sedang_mengerjakan' ? attempt.partAScore : null;
  const sumatifB = attempt && attempt.status === 'dinilai' ? attempt.partBScore?.total ?? null : null;
  const sumatifTotal = attempt && attempt.status === 'dinilai' ? attempt.totalScore : null;

  let finalScore = null;
  if (lkmScore !== null && sumatifTotal !== null) {
    finalScore = Math.round(lkmScore * CONSTANTS.WEIGHTS.tugas + sumatifTotal * CONSTANTS.WEIGHTS.sumatif);
  } else if (sumatifTotal !== null) {
    finalScore = Math.round(sumatifTotal * CONSTANTS.WEIGHTS.sumatif);
  }

  let status = 'Proses';
  if (finalScore !== null) {
    status = finalScore >= db.settings.passingScore ? 'Tuntas / PASS' : 'Belum Tuntas';
  }

  const certEligible =
    progressPct >= db.settings.certMinProgress &&
    finalScore !== null &&
    finalScore >= db.settings.passingScore &&
    db.settings.releaseGrades;

  return {
    totalMaterials,
    doneCount,
    progressPct,
    lkmSub,
    lkmScore,
    attempt,
    quizAttempt,
    att,
    sumatifA,
    sumatifB,
    sumatifTotal,
    finalScore,
    status,
    certEligible,
  };
};

const exportCSV = (rows, filename = 'Rekap_Nilai_QC_Learn_TP_v2.csv') => {
  const headers = [
    'Nama Murid', 'Kelas', 'Jumlah Login', 'Login Pertama', 'Aktivitas Terakhir',
    'Progres Modul (%)', 'Status Pre-Test', 'Kuis Harian',
    'Status Sumatif', 'Sumatif Bag A', 'Sumatif Bag B', 'Total Sumatif',
    'Tugas LKM', 'Nilai Akhir', 'Status Kelulusan', 'Absensi'
  ];
  const csv = [
    headers.join(';'),
    ...rows.map((r) => [
      `"${r.name}"`,
      r.classId,
      r.loginCount || 1,
      `"${formatDateTime(r.firstLoginAt)}"`,
      `"${formatDateTime(r.lastActiveAt)}"`,
      r.progressPct,
      r.preTestStatus,
      r.quizAttempt?.status === 'selesai' ? r.quizAttempt.score : r.quizAttempt?.answeredCount || 0,
      r.attempt?.status || 'belum_mulai',
      r.sumatifA ?? '-',
      r.sumatifB ?? '-',
      r.sumatifTotal ?? '-',
      r.lkmScore ?? '-',
      r.finalScore ?? '-',
      `"${r.status}"`,
      r.att?.status || 'Belum',
    ].join(';')),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

/* ==========================================================================
   6. UI PRIMITIVES (BlueprintLogo, Toast, Modal, Badge, EmptyState)
   ========================================================================== */
const BlueprintLogo = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0">
    <rect width="48" height="48" rx="12" fill="#0B2545" stroke="#06B6D4" strokeWidth="1.5" />
    <path d="M8 24H40M24 8V40" stroke="#06B6D4" strokeOpacity="0.25" strokeDasharray="3 3" />
    <circle cx="24" cy="24" r="11" stroke="#F97316" strokeWidth="2.5" />
    <circle cx="24" cy="24" r="4" fill="#06B6D4" />
    <path d="M12 12L17 17M36 12L31 17M12 36L17 31M36 36L31 31" stroke="#FACC15" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ToastStack = ({ toasts, onDismiss }) => (
  <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none no-print">
    {toasts.map((t) => (
      <div
        key={t.id}
        className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl shadow-lg border text-sm transition-all ${
          t.type === 'error'
            ? 'bg-red-50 border-red-200 text-red-900'
            : t.type === 'warning'
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : t.type === 'info'
            ? 'bg-cyan-50 border-cyan-200 text-cyan-900'
            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}
      >
        {t.type === 'error' ? (
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
        ) : t.type === 'warning' ? (
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${t.type === 'info' ? 'text-cyan-600' : 'text-emerald-600'}`} />
        )}
        <div className="flex-1 leading-snug text-xs sm:text-sm">{t.message}</div>
        <button onClick={() => onDismiss(t.id)} className="text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
      </div>
    ))}
  </div>
);

const Modal = ({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children, footer }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm no-print">
      <div className={`bg-white rounded-2xl shadow-2xl border border-slate-200 w-full ${maxWidth} max-h-[92vh] flex flex-col overflow-hidden`}>
        <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100 bg-[#0B2545] text-white">
          <div>
            <h3 className="font-bold text-base sm:text-lg leading-tight">{title}</h3>
            {subtitle && <p className="text-xs text-cyan-200 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
        {footer && <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
};

const LMSContext = createContext(null);
const useLMS = () => useContext(LMSContext);

/* ==========================================================================
   7. HALAMAN LOGIN (Tab Murid Bersih Tanpa Demo + Tab Guru/Admin)
   ========================================================================== */
const LoginPage = ({ onLogin }) => {
  const { db, updateDB, notify, addLog } = useLMS();
  const [tab, setTab] = useState('murid'); // 'murid' default

  // Form Murid
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('X TP 1');
  const [studentPass, setStudentPass] = useState('');
  const [showStudentPass, setShowStudentPass] = useState(false);

  // Form Guru/Admin
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPass, setStaffPass] = useState('');
  const [showStaffPass, setShowStaffPass] = useState(false);

  const [error, setError] = useState('');

  const handleStudentLogin = (e) => {
    e.preventDefault();
    setError('');
    const cleanName = studentName.trim();
    if (!cleanName) {
      setError('Silakan masukkan nama lengkap Anda.');
      return;
    }
    if (studentPass !== db.settings.studentPassword) {
      setError('Kata sandi salah. Hubungi guru pengampu untuk mendapatkan sandi kelas.');
      return;
    }

    const now = new Date().toISOString();
    const existing = (db.students || []).find(
      (s) => s.name.trim().toLowerCase() === cleanName.toLowerCase()
    );

    if (existing) {
      if (!existing.active) {
        setError('Akun Anda telah dinonaktifkan oleh Admin. Silakan hubungi guru atau admin.');
        return;
      }
      updateDB((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === existing.id
            ? {
                ...s,
                classId: studentClass,
                lastLoginAt: now,
                lastActiveAt: now,
                loginCount: (s.loginCount || 1) + 1,
                lastAction: 'Login kembali ke LMS',
              }
            : s
        ),
      }));
      addLog(existing.name, studentClass, 'murid', 'Login kembali ke LMS');
      notify(`Selamat datang kembali, ${existing.name}! Progres Anda siap dilanjutkan.`, 'success');
      onLogin({ id: existing.id, role: 'murid' });
    } else {
      const newStudent = {
        id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        role: 'murid',
        classId: studentClass,
        active: true,
        avatarInitials: getInitials(cleanName),
        completedModules: [],
        preTestStatus: 'belum_dibuka',
        preTestOpenedAt: null,
        preTestCompletedAt: null,
        firstLoginAt: now,
        lastLoginAt: now,
        lastActiveAt: now,
        loginCount: 1,
        lastAction: 'Pertama kali login ke LMS',
      };
      updateDB((prev) => ({
        ...prev,
        students: [...(prev.students || []), newStudent],
      }));
      addLog(cleanName, studentClass, 'murid', 'Pertama kali login ke LMS');
      notify(`Selamat datang, ${cleanName}! Akun belajar Anda siap dimulai dari 0%.`, 'success');
      onLogin({ id: newStudent.id, role: 'murid' });
    }
  };

  const handleStaffLogin = (e, demoEmail = null, demoPass = null) => {
    if (e) e.preventDefault();
    setError('');
    const em = (demoEmail ?? staffEmail).trim().toLowerCase();
    const pw = demoPass ?? staffPass;
    const found = db.users.find((u) => u.email.toLowerCase() === em && u.password === pw);
    if (!found) {
      setError('Email atau kata sandi Guru/Admin tidak sesuai.');
      return;
    }
    if (!found.active) {
      setError('Akun ini sedang dinonaktifkan.');
      return;
    }
    addLog(found.name, found.classId, found.role, `Login ke panel ${getRoleLabel(found.role)}`);
    notify(`Berhasil masuk sebagai ${found.name}.`, 'success');
    onLogin({ id: found.id, role: found.role });
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col lg:flex-row"
      style={{
        backgroundColor: THEME.navy,
        backgroundImage:
          'linear-gradient(rgba(6,182,212,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.08) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      {/* Hero Blueprint Kiri */}
      <div className="flex-1 flex flex-col justify-center px-6 py-10 lg:px-14 text-white">
        <div className="max-w-xl">
          <div className="flex items-center gap-3.5 mb-6">
            <BlueprintLogo size={52} />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{db.settings.platformName}</h1>
              <p className="text-xs sm:text-sm text-cyan-300 font-medium">{CONSTANTS.SUBTITLE}</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5" /> {CONSTANTS.PENDEKATAN}
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold leading-tight mb-4">
            Presisi Matematika untuk <span className="text-[#F97316]">Teknik Pemesinan</span> Modern
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8">
            Platform pembelajaran digital Kelas <strong>X TP 1 & X TP 2</strong> — Materi{' '}
            <strong className="text-white">{CONSTANTS.MATERI}</strong>. Mulai belajar dari nol, kerjakan
            Asesmen Diagnostik & Sumatif secara mandiri, dan pantau progres secara real-time.
          </p>

          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Durasi Materi', val: '1 × 2 JP' },
              { label: 'Asesmen Sumatif', val: '30 Menit' },
              { label: 'Passing Grade', val: `≥ ${db.settings.passingScore}` },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-lg sm:text-xl font-bold font-mono text-[#FACC15]">{item.val}</div>
                <div className="text-[11px] text-slate-300">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Kartu Login Kanan */}
      <div className="w-full lg:w-[490px] xl:w-[530px] flex items-center justify-center p-5 sm:p-8 bg-[#F4F7FB] lg:rounded-l-[2.5rem] shadow-2xl">
        <div className="w-full max-w-md space-y-5">
          {/* Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-200/80">
            <button
              type="button"
              onClick={() => { setTab('murid'); setError(''); }}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                tab === 'murid' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Login Murid
            </button>
            <button
              type="button"
              onClick={() => { setTab('staff'); setError(''); }}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                tab === 'staff' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Login Guru / Admin
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'murid' ? (
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-[#0B2545]">Masuk sebagai Murid</h3>
                <p className="text-xs text-slate-500 mt-0.5">Masukkan nama lengkap Anda, pilih kelas, dan ketik sandi kelas dari guru.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Pilih Kelas</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {CONSTANTS.CLASSES.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setStudentClass(cls)}
                      className={`py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                        studentClass === cls
                          ? 'bg-cyan-50 border-cyan-500 text-[#0B2545]'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi Kelas</label>
                <div className="relative">
                  <input
                    type={showStudentPass ? 'text' : 'password'}
                    value={studentPass}
                    onChange={(e) => setStudentPass(e.target.value)}
                    placeholder="Masukkan kata sandi kelas"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowStudentPass(!showStudentPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showStudentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all"
              >
                Masuk ke QC-Learn TP
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-[#0B2545]">Portal Pengajar & Admin</h3>
                <p className="text-xs text-slate-500 mt-0.5">Kelola materi, pantau progres murid real-time, dan koreksi asesmen.</p>
              </div>

              <form onSubmit={handleStaffLogin} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="guru@qclearn.id"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi</label>
                  <div className="relative">
                    <input
                      type={showStaffPass ? 'text' : 'password'}
                      value={staffPass}
                      onChange={(e) => setStaffPass(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowStaffPass(!showStaffPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showStaffPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0B2545] hover:bg-slate-800 text-white font-bold text-sm transition-all"
                >
                  Masuk
                </button>
              </form>

              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Akses Cepat Demo (Khusus Pengajar / Admin)
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStaffLogin(null, 'guru@qclearn.id', 'guru123')}
                    className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-cyan-500 text-left flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#0B2545]">Masuk sebagai Pengajar (Demo)</div>
                      <div className="text-[11px] font-mono text-slate-500">guru@qclearn.id / guru123</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStaffLogin(null, 'admin@qclearn.id', 'admin123')}
                    className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-500 text-left flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#0B2545]">Masuk sebagai Admin (Demo)</div>
                      <div className="text-[11px] font-mono text-slate-500">admin@qclearn.id / admin123</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   8. KOMPONEN MONITOR PROGRES REAL-TIME (Dipakai di Dashboard & Progres Guru)
   ========================================================================== */
const LiveStudentMonitor = ({ currentUser, onNavigate, onJumpToGrading }) => {
  const { db, updateDB, notify, refreshFromStorage } = useLMS();
  const [classFilter, setClassFilter] = useState('Semua');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [detailStudentId, setDetailStudentId] = useState(null);

  const students = db.students || [];
  const xtp1Count = students.filter((s) => s.classId === 'X TP 1').length;
  const xtp2Count = students.filter((s) => s.classId === 'X TP 2').length;

  const enriched = useMemo(
    () => students.map((s) => ({ ...s, ...computeStudentMetrics(s, db) })),
    [students, db]
  );

  const sedangUjianCount = enriched.filter((e) => e.attempt?.status === 'sedang_mengerjakan').length;
  const menungguKoreksiCount = enriched.filter((e) => e.attempt?.status === 'menunggu_koreksi').length;
  const avgProgress = enriched.length
    ? Math.round(enriched.reduce((sum, e) => sum + e.progressPct, 0) / enriched.length)
    : 0;

  const filtered = enriched.filter((s) => {
    if (classFilter !== 'Semua' && s.classId !== classFilter) return false;
    if (search.trim() && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter === 'sedang_mengerjakan' && s.attempt?.status !== 'sedang_mengerjakan') return false;
    if (statusFilter === 'menunggu_koreksi' && s.attempt?.status !== 'menunggu_koreksi') return false;
    if (statusFilter === 'dinilai' && s.attempt?.status !== 'dinilai') return false;
    return true;
  });

  const resetStudentExam = (sid) => {
    updateDB((prev) => {
      const nextAttempts = { ...(prev.summativeAttempts || {}) };
      delete nextAttempts[sid];
      return { ...prev, summativeAttempts: nextAttempts };
    });
    notify('Ujian murid telah direset. Murid dapat mengerjakan ulang.', 'info');
    setDetailStudentId(null);
  };

  const renderQuestionBox = (num, attempt, exam) => {
    const base = 'w-6 h-6 rounded-md font-mono font-bold text-[10px] flex items-center justify-center border';
    if (!attempt) return <span key={num} className={`${base} bg-slate-100 text-slate-400 border-slate-200`} title={`Soal ${num}: Belum mulai`}>{num}</span>;

    if (num <= 4) {
      const picked = attempt.mcAnswers?.[num];
      const isFlag = attempt.flagged?.[num];
      const q = exam.partA.find((x) => x.id === num);
      if (attempt.status !== 'sedang_mengerjakan') {
        if (!picked) return <span key={num} className={`${base} bg-slate-200 text-slate-500 border-slate-300`} title={`Soal ${num}: Kosong`}>{num}</span>;
        const ok = picked === q?.correctKey;
        return (
          <span
            key={num}
            className={`${base} ${ok ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-red-500 text-white border-red-600'}`}
            title={`Soal ${num}: ${picked} (${ok ? 'Benar' : `Salah, kunci ${q?.correctKey}`})`}
          >
            {num}
          </span>
        );
      }
      if (isFlag) return <span key={num} className={`${base} bg-[#FACC15] text-slate-900 border-amber-400`} title={`Soal ${num}: Ragu-ragu`}>{num}</span>;
      if (picked) return <span key={num} className={`${base} bg-cyan-500 text-white border-cyan-600`} title={`Soal ${num}: Dijawab (${picked})`}>{num}</span>;
      return <span key={num} className={`${base} bg-slate-100 text-slate-400 border-slate-200`} title={`Soal ${num}: Belum dijawab`}>{num}</span>;
    } else {
      // Soal 5 (Uraian)
      const es = isEssayAnswered(attempt.essayAnswers);
      if (attempt.status === 'dinilai') return <span key={num} className={`${base} bg-emerald-500 text-white border-emerald-600`} title="Soal 5: Sudah dinilai">{num}</span>;
      if (attempt.status === 'menunggu_koreksi') return <span key={num} className={`${base} bg-[#F97316] text-white border-orange-600`} title="Soal 5: Menunggu koreksi">{num}</span>;
      if (attempt.flagged?.[5]) return <span key={num} className={`${base} bg-[#FACC15] text-slate-900 border-amber-400`} title="Soal 5: Ragu-ragu">{num}</span>;
      if (es.any) return <span key={num} className={`${base} bg-cyan-500 text-white border-cyan-600`} title="Soal 5: Sudah diisi sebagian/lengkap">{num}</span>;
      return <span key={num} className={`${base} bg-slate-100 text-slate-400 border-slate-200`} title="Soal 5: Belum diisi">{num}</span>;
    }
  };

  const detailStudent = detailStudentId ? enriched.find((x) => x.id === detailStudentId) : null;

  return (
    <div className="space-y-4">
      {/* Header Sandi Kelas (Khusus Guru/Admin) + Segarkan Live */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <Activity className="w-3.5 h-3.5" /> Live Monitor Aktif
          </div>
          <div className="text-xs text-slate-600">
            Sandi Login Murid:{' '}
            <code className="px-2 py-0.5 rounded bg-slate-100 font-mono font-bold text-[#0B2545]">{db.settings.studentPassword}</code>
            <button
              onClick={() => { navigator.clipboard?.writeText(db.settings.studentPassword); notify('Sandi kelas murid disalin!', 'success'); }}
              className="ml-2 text-cyan-600 hover:underline font-semibold"
            >
              Salin
            </button>
          </div>
        </div>
        <button
          onClick={() => { refreshFromStorage(); notify('Data progres disegarkan dari penyimpanan lokal.', 'info'); }}
          className="px-3.5 py-1.5 rounded-xl bg-[#0B2545] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Segarkan Data Live
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Total Murid Login</div>
          <div className="text-2xl font-extrabold font-mono text-[#0B2545] mt-1">{students.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">X TP 1: {xtp1Count} • X TP 2: {xtp2Count}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Sedang Mengerjakan</div>
          <div className="text-2xl font-extrabold font-mono text-cyan-600 mt-1">{sedangUjianCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Asesmen Sumatif Live</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Menunggu Koreksi</div>
          <div className="text-2xl font-extrabold font-mono text-[#F97316] mt-1">{menungguKoreksiCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Uraian Bagian B</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Rata-rata Progres</div>
          <div className="text-2xl font-extrabold font-mono text-emerald-600 mt-1">{avgProgress}%</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Penyelesaian Modul</div>
        </div>
      </div>

      {/* Filter & Tabel Monitoring */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-[#0B2545]">Monitoring Login & Progres Pengerjaan Soal</h3>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama murid..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold">
              <option value="Semua">Semua Kelas</option>
              <option value="X TP 1">X TP 1</option>
              <option value="X TP 2">X TP 2</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold">
              <option value="Semua">Semua Status</option>
              <option value="sedang_mengerjakan">Sedang Mengerjakan</option>
              <option value="menunggu_koreksi">Menunggu Koreksi</option>
              <option value="dinilai">Sudah Dinilai</option>
            </select>
          </div>
        </div>

        {students.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 text-center space-y-3">
            <Users className="w-10 h-10 text-slate-400 mx-auto" />
            <div className="font-bold text-slate-700 text-sm">Belum ada murid yang login</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Data awal memang dikosongkan agar seluruh murid memulai dari 0%. Minta murid membuka halaman login tab <strong>Login Murid</strong>, memasukkan nama lengkap, memilih kelas, dan menggunakan sandi kelas.
            </p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(`Login QC-Learn TP | Sandi Kelas: ${db.settings.studentPassword}`);
                notify('Info login murid disalin ke clipboard!', 'success');
              }}
              className="px-4 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Salin Info Login Murid
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-2.5 text-left">Murid & Kelas</th>
                  <th className="p-2.5 text-left">Modul</th>
                  <th className="p-2.5 text-left">Pre-Test</th>
                  <th className="p-2.5 text-left">Kuis</th>
                  <th className="p-2.5 text-left">Progres Soal Sumatif (1–5)</th>
                  <th className="p-2.5 text-left">Tugas LKM</th>
                  <th className="p-2.5 text-left">Absen</th>
                  <th className="p-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const att = s.attempt;
                  const ansCount = att
                    ? [1, 2, 3, 4].filter((n) => att.mcAnswers?.[n]).length + (isEssayAnswered(att.essayAnswers).any ? 1 : 0)
                    : 0;
                  return (
                    <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                      <td className="p-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#0B2545] text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                            {s.avatarInitials}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{s.name}</div>
                            <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                              <span className="font-semibold text-cyan-700">{s.classId}</span>
                              <span>• {s.loginCount}x login</span>
                              <span>• {formatTimeWIB(s.lastActiveAt)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-2.5">
                        <div className="font-mono font-bold text-slate-700">{s.doneCount}/{s.totalMaterials}</div>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                          <div className="h-full bg-cyan-500" style={{ width: `${s.progressPct}%` }} />
                        </div>
                      </td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.preTestStatus === 'selesai'
                            ? 'bg-emerald-100 text-emerald-700'
                            : s.preTestStatus === 'dibuka'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {s.preTestStatus === 'selesai' ? 'Selesai' : s.preTestStatus === 'dibuka' ? 'Sudah Dibuka' : 'Belum Dibuka'}
                        </span>
                      </td>
                      <td className="p-2.5 font-mono">
                        {s.quizAttempt?.status === 'selesai'
                          ? <span className="text-emerald-700 font-bold">Skor {s.quizAttempt.score}</span>
                          : s.quizAttempt?.answeredCount
                          ? <span className="text-cyan-700">{s.quizAttempt.answeredCount}/2</span>
                          : <span className="text-slate-400">Belum</span>}
                      </td>
                      <td className="p-2.5">
                        <div className="flex items-center gap-1 mb-1">
                          {[1, 2, 3, 4, 5].map((num) => renderQuestionBox(num, att, db.summativeExam))}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {!att
                            ? 'Belum mulai'
                            : att.status === 'sedang_mengerjakan'
                            ? `Mengerjakan ${ansCount}/5 • ${formatTimer(att.remainingSeconds)}`
                            : att.status === 'menunggu_koreksi'
                            ? 'Menunggu koreksi'
                            : `Selesai • Nilai ${att.totalScore}`}
                        </div>
                      </td>
                      <td className="p-2.5">
                        {s.lkmSub ? (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.lkmSub.status === 'Dinilai' ? 'bg-emerald-100 text-emerald-700' : 'bg-cyan-100 text-cyan-800'
                          }`}>
                            {s.lkmSub.status === 'Dinilai' ? `Dinilai (${s.lkmSub.score})` : s.lkmSub.status}
                          </span>
                        ) : <span className="text-slate-400">Belum</span>}
                      </td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.att?.status === 'Hadir' ? 'bg-emerald-100 text-emerald-700' : s.att?.status ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {s.att?.status || 'Belum'}
                        </span>
                      </td>
                      <td className="p-2.5 text-right">
                        <button onClick={() => setDetailStudentId(s.id)} className="px-2.5 py-1 rounded-lg bg-[#0B2545] hover:bg-slate-800 text-white font-semibold">
                          Lihat Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detail Progres Murid */}
      <Modal
        open={!!detailStudent}
        onClose={() => setDetailStudentId(null)}
        title={detailStudent ? `Detail Progres: ${detailStudent.name}` : ''}
        subtitle={detailStudent ? `${detailStudent.classId} • ${detailStudent.loginCount}x Login • Terakhir: ${formatDateTime(detailStudent.lastActiveAt)}` : ''}
        maxWidth="max-w-3xl"
        footer={
          detailStudent && (
            <>
              {detailStudent.attempt && (
                <button onClick={() => resetStudentExam(detailStudent.id)} className="px-3.5 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold">
                  Reset Ujian
                </button>
              )}
              {detailStudent.attempt && detailStudent.attempt.status !== 'sedang_mengerjakan' && (
                <button
                  onClick={() => { setDetailStudentId(null); onJumpToGrading?.(detailStudent.id); }}
                  className="px-4 py-2 rounded-xl bg-[#F97316] text-white text-xs font-bold"
                >
                  Koreksi Uraian Bagian B
                </button>
              )}
              <button onClick={() => setDetailStudentId(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold">Tutup</button>
            </>
          )
        }
      >
        {detailStudent && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border">
                <div className="text-slate-500">Login Pertama</div>
                <div className="font-mono font-bold mt-0.5">{formatDateTime(detailStudent.firstLoginAt)}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border">
                <div className="text-slate-500">Pre-Test</div>
                <div className="font-bold mt-0.5 capitalize">{detailStudent.preTestStatus.replace('_', ' ')}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border">
                <div className="text-slate-500">Progres Modul</div>
                <div className="font-mono font-bold mt-0.5">{detailStudent.doneCount}/{detailStudent.totalMaterials} ({detailStudent.progressPct}%)</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border">
                <div className="text-slate-500">Aktivitas Terakhir</div>
                <div className="font-medium mt-0.5">{detailStudent.lastAction}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="font-bold text-[#0B2545]">Rincian Jawaban Asesmen Sumatif</div>
              {!detailStudent.attempt ? (
                <div className="text-slate-500">Murid belum memulai Asesmen Sumatif.</div>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                    {db.summativeExam.partA.map((q) => {
                      const picked = detailStudent.attempt.mcAnswers?.[q.id];
                      const ok = picked === q.correctKey;
                      return (
                        <div key={q.id} className={`p-2 rounded-lg border ${picked ? (ok ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200') : 'bg-slate-50 border-slate-200'}`}>
                          Soal {q.id}: <strong>{picked || '-'}</strong> {picked ? (ok ? '✓' : `✕ (${q.correctKey})`) : ''}
                        </div>
                      );
                    })}
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <strong>Uraian 5.1:</strong> {detailStudent.attempt.essayAnswers?.s5_1_text || 'Belum ada teks penjelasan'}
                    <div className="font-mono text-[11px] text-slate-600 mt-1">
                      JS: SM={detailStudent.attempt.essayAnswers?.s5_1_js_sm || '-'} SR={detailStudent.attempt.essayAnswers?.s5_1_js_sr || '-'} %K={detailStudent.attempt.essayAnswers?.s5_1_js_k || '-'} | MS: SM={detailStudent.attempt.essayAnswers?.s5_1_ms_sm || '-'} SR={detailStudent.attempt.essayAnswers?.s5_1_ms_sr || '-'} %K={detailStudent.attempt.essayAnswers?.s5_1_ms_k || '-'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <strong>Uraian 5.2:</strong> 25,04 mm → <strong>{detailStudent.attempt.essayAnswers?.s5_2_s1_status || '-'}</strong> | 24,94 mm → <strong>{detailStudent.attempt.essayAnswers?.s5_2_s2_status || '-'}</strong>
                    <div className="text-slate-600 mt-1">{detailStudent.attempt.essayAnswers?.s5_2_reason || 'Belum ada alasan matematis'}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

/* ==========================================================================
   9. BERANDA / DASHBOARD
   ========================================================================== */
const DashboardView = ({ currentUser, onNavigate, onJumpToGrading }) => {
  const { db } = useLMS();
  const isStaff = currentUser.role === 'guru' || currentUser.role === 'admin';

  if (isStaff) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-[#0B2545] text-white p-6 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FACC15] mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Panel Kendali {getRoleLabel(currentUser.role)}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Halo, {currentUser.name}</h2>
            <p className="text-sm text-cyan-100">
              Pantau siapa saja murid yang sudah login, status Pre-Test, progres pengerjaan soal Sumatif secara real-time, serta sakelar rilis nilai:{' '}
              <span className={`font-bold px-2 py-0.5 rounded ${db.settings.releaseGrades ? 'bg-emerald-500/30 text-emerald-200' : 'bg-amber-500/30 text-amber-200'}`}>
                {db.settings.releaseGrades ? 'DIRILIS (ON)' : 'TERSEMBUNYI (OFF)'}
              </span>
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-15"><BlueprintLogo size={180} /></div>
        </div>

        <LiveStudentMonitor currentUser={currentUser} onNavigate={onNavigate} onJumpToGrading={onJumpToGrading} />

        {/* Log Aktivitas */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-[#0B2545] mb-3">Log Aktivitas Real-Time</h3>
          {(db.activityLogs || []).length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada aktivitas tercatat.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {db.activityLogs.slice(0, 15).map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-2 last:border-0">
                  <span className="font-mono text-slate-400 shrink-0">{log.time}</span>
                  <div>
                    <span className="font-bold text-slate-800">{log.actor}</span>{' '}
                    <span className="text-slate-500">({log.classId})</span> — <span className="text-slate-700">{log.action}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Dashboard Murid (Mulai 0%)
  const m = computeStudentMetrics(currentUser, db);
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0B2545] text-white p-6 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 mb-2">
            Kelas {currentUser.classId} • {CONSTANTS.FASE}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">Selamat Belajar, {currentUser.name}!</h2>
          <p className="text-sm text-slate-200 mb-5">
            Ikuti alur belajar materi <strong>{CONSTANTS.MATERI}</strong> secara bertahap dari 0% hingga tuntas dan dapatkan e-Sertifikat.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button onClick={() => onNavigate('exams')} className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-sm font-bold flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4" /> Buka Asesmen & Pre-Test
            </button>
            <button onClick={() => onNavigate('materials')} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Mulai Baca Modul
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Progres Modul</div>
          <div className="text-2xl font-extrabold font-mono text-cyan-600 mt-1">{m.progressPct}%</div>
          <div className="w-full h-2 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-cyan-500 transition-all" style={{ width: `${m.progressPct}%` }} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Pre-Test Diagnostik</div>
          <div className="text-base font-bold text-[#0B2545] mt-1 capitalize">{currentUser.preTestStatus.replace('_', ' ')}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Asesmen Sumatif</div>
          <div className="text-base font-bold text-[#0B2545] mt-1">
            {!m.attempt ? 'Belum Mulai' : m.attempt.status === 'sedang_mengerjakan' ? 'Sedang Dikerjakan' : db.settings.releaseGrades ? `Nilai: ${m.attempt.totalScore ?? '-'}` : 'Menunggu Rilis Guru'}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Kehadiran</div>
          <div className={`text-base font-bold mt-1 ${m.att?.status === 'Hadir' ? 'text-emerald-600' : 'text-amber-600'}`}>
            {m.att?.status || 'Belum Absen'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
        <h3 className="font-bold text-[#0B2545] flex items-center gap-2"><Bell className="w-4 h-4 text-[#F97316]" /> Pengumuman Kelas</h3>
        {db.announcements.map((a) => (
          <div key={a.id} className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
            <div className="font-bold text-sm text-[#0B2545]">{a.title}</div>
            <p className="text-xs text-slate-700 mt-1">{a.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==========================================================================
   10. MODUL MATERI & KALKULATOR TPACK
   ========================================================================== */
const ToleranceCalculator = () => {
  const [hp, setHp] = useState(25.0);
  const [spt, setSpt] = useState(0.01);
  const [tol, setTol] = useState(0.05);
  const sm = spt / 2;
  const ba = hp + tol;
  const bb = hp - tol;
  const sr = hp > 0 ? sm / hp : 0;
  const pctK = sr * 100;

  return (
    <div className="rounded-xl bg-[#0B2545] text-white p-4 space-y-3">
      <div className="flex items-center gap-2 text-cyan-300 font-semibold text-xs sm:text-sm">
        <Calculator className="w-4 h-4" /> Kalkulator Interaktif Toleransi & Galat (TPACK)
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="text-slate-300 block mb-1">Hasil Ukur (HP) mm</label>
          <input type="number" step="0.01" value={hp} onChange={(e) => setHp(parseFloat(e.target.value) || 0)} className="w-full px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white font-mono" />
        </div>
        <div>
          <label className="text-slate-300 block mb-1">Ketelitian Alat (SPT) mm</label>
          <select value={spt} onChange={(e) => setSpt(parseFloat(e.target.value))} className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-white/20 text-white font-mono">
            <option value={0.01}>0,01 mm (Mikrometer)</option>
            <option value={0.05}>0,05 mm (Jangka Sorong)</option>
            <option value={0.1}>0,1 mm (Mistar Halus)</option>
            <option value={1}>1 mm (Mistar Biasa)</option>
          </select>
        </div>
        <div>
          <label className="text-slate-300 block mb-1">Toleransi (± mm)</label>
          <input type="number" step="0.01" value={tol} onChange={(e) => setTol(parseFloat(e.target.value) || 0)} className="w-full px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white font-mono" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono text-xs">
        <div className="bg-white/10 rounded-lg p-2"><div className="text-[10px] text-cyan-200">SM</div><strong>{sm.toFixed(3)}</strong></div>
        <div className="bg-white/10 rounded-lg p-2"><div className="text-[10px] text-cyan-200">BB</div><strong>{bb.toFixed(2)}</strong></div>
        <div className="bg-white/10 rounded-lg p-2"><div className="text-[10px] text-cyan-200">BA</div><strong>{ba.toFixed(2)}</strong></div>
        <div className="bg-white/10 rounded-lg p-2"><div className="text-[10px] text-cyan-200">SR</div><strong>{sr.toFixed(5)}</strong></div>
        <div className="bg-[#F97316]/30 border border-[#F97316] rounded-lg p-2 col-span-2 sm:col-span-1"><div className="text-[10px] text-orange-200">%K</div><strong>{pctK.toFixed(3)}%</strong></div>
      </div>
    </div>
  );
};

const MaterialsView = ({ currentUser }) => {
  const { db, updateDB, notify, addLog } = useLMS();
  const isStaff = currentUser.role === 'guru' || currentUser.role === 'admin';
  const [previewMat, setPreviewMat] = useState(null);
  const [editMat, setEditMat] = useState(null);
  const [form, setForm] = useState({ title: '', category: '', duration: '', summary: '', externalUrl: '' });

  const logExternalOpen = (m) => {
    addLog(currentUser.name, currentUser.classId, currentUser.role, `Membuka ${m.title}`);
  };

  const toggleDone = (matId) => {
    const now = new Date().toISOString();
    updateDB((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== currentUser.id) return s;
        const has = (s.completedModules || []).includes(matId);
        const next = has ? s.completedModules.filter((x) => x !== matId) : [...(s.completedModules || []), matId];
        return { ...s, completedModules: next, lastActiveAt: now, lastAction: has ? 'Membatalkan tanda selesai materi' : 'Menyelesaikan materi pembelajaran' };
      }),
    }));
    addLog(currentUser.name, currentUser.classId, 'murid', 'Memperbarui progres modul pembelajaran');
    notify('Progres modul diperbarui!', 'success');
  };

  const openEdit = (m) => {
    setEditMat(m);
    setForm({ title: m.title, category: m.category, duration: m.duration, summary: m.summary, externalUrl: m.externalUrl || '' });
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return notify('Judul materi wajib diisi.', 'error');
    updateDB((prev) => ({
      ...prev,
      materials: prev.materials.map((m) =>
        m.id === editMat.id
          ? { ...m, ...form, isCustomEdited: true }
          : m
      ),
    }));
    notify('Materi berhasil diperbarui!', 'success');
    setEditMat(null);
  };

  const myDone = currentUser.completedModules || [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0B2545]">Materi & Modul Pembelajaran</h2>
        <p className="text-xs text-slate-500">Klik judul atau tombol Buka Modul untuk membuka tautan resmi Google Docs / Canva di tab baru.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {db.materials.map((m, idx) => {
          const done = myDone.includes(m.id);
          const isExternal = Boolean(m.externalUrl);
          return (
            <div key={m.id} className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition-all hover:shadow-md ${done ? 'border-emerald-300' : 'border-slate-200'}`}>
              <div>
                <div className="flex justify-between items-center mb-2.5 gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-100">
                      {idx + 1}. {m.category}
                    </span>
                    {m.sourceLabel && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{m.sourceLabel}</span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 shrink-0">{m.duration}</span>
                </div>

                {isExternal ? (
                  <a
                    href={m.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => logExternalOpen(m)}
                    className="font-bold text-[#0B2545] hover:text-[#F97316] transition-colors mb-1.5 inline-block leading-snug"
                  >
                    {m.title}
                  </a>
                ) : (
                  <h3 className="font-bold text-[#0B2545] mb-1.5 leading-snug">{m.title}</h3>
                )}

                <p className="text-xs text-slate-600 leading-relaxed mb-4">{m.summary}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2 flex-wrap">
                  {isExternal ? (
                    <a
                      href={m.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => logExternalOpen(m)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0B2545] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Buka Modul
                    </a>
                  ) : (
                    <button
                      onClick={() => setPreviewMat(m)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0B2545] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Buka Modul
                    </button>
                  )}

                  {(m.pdfSummary || m.lkmSummary) && (
                    <button
                      onClick={() => setPreviewMat(m)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" /> Ringkasan
                    </button>
                  )}

                  {isStaff && (
                    <button onClick={() => openEdit(m)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0B2545]" title="Edit Materi">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {!isStaff && (
                  <button
                    onClick={() => toggleDone(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'}`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {done ? 'Selesai' : 'Tandai Selesai'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Ringkasan Bahan Ajar (PPt_Galat dan Kesalahan SMK), LKM, Video, Alat Digital */}
      <Modal
        open={!!previewMat}
        onClose={() => setPreviewMat(null)}
        title={previewMat?.title || ''}
        subtitle={previewMat?.category}
        maxWidth="max-w-3xl"
        footer={
          previewMat?.externalUrl && (
            <a
              href={previewMat.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              Buka Dokumen Penuh ({previewMat.sourceLabel || 'Tautan'}) <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )
        }
      >
        {previewMat?.pdfSummary && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-100 space-y-2">
              <div className="font-bold text-[#0B2545] text-sm">Tujuan Pembelajaran</div>
              <ol className="list-decimal pl-5 space-y-1 text-slate-700">
                {previewMat.pdfSummary.objectives.map((o, i) => <li key={i}>{o}</li>)}
              </ol>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="font-bold text-[#0B2545] text-sm">Pertanyaan Pemantik</div>
              <ol className="list-decimal pl-5 space-y-1 text-slate-700">
                {previewMat.pdfSummary.triggers.map((t, i) => <li key={i}>{t}</li>)}
              </ol>
            </div>
            <div className="space-y-2">
              <div className="font-bold text-[#0B2545] text-sm">Cheat Sheet — 5 Rumus Inti Galat Pengukuran</div>
              <div className="grid grid-cols-1 gap-2">
                {previewMat.pdfSummary.cheatSheet.map((c) => (
                  <div key={c.num} className="p-3 rounded-xl bg-[#0B2545] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-cyan-300 font-bold">{c.num}. {c.name}</div>
                      <pre className="font-mono text-xs text-[#FACC15] whitespace-pre-wrap mt-0.5">{c.formula}</pre>
                    </div>
                    <div className="text-[11px] text-slate-300 sm:text-right sm:max-w-[220px]">{c.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {previewMat?.lkmSummary && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-[#0B2545] text-sm mb-1">Skenario Industri</div>
              <p className="text-slate-700 leading-relaxed">{previewMat.lkmSummary.scenario}</p>
            </div>
            <ol className="list-decimal pl-5 space-y-1 text-slate-700">
              {previewMat.lkmSummary.steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
            <div className="p-3 rounded-xl bg-[#0B2545] text-white font-mono flex justify-between items-center gap-2">
              <span className="truncate">{previewMat.lkmSummary.formula}</span>
              <button onClick={() => { navigator.clipboard?.writeText(previewMat.lkmSummary.formula); notify('Rumus disalin!', 'success'); }} className="px-2.5 py-1 rounded bg-[#F97316] font-sans font-bold shrink-0">Salin</button>
            </div>
            <div>
              <div className="font-bold text-[#0B2545] mb-1.5">Tabel 1. Eksplorasi Ketelitian Alat Ukur</div>
              <div className="overflow-x-auto">
                <table className="w-full border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-2 text-left">Alat Ukur</th><th className="p-2 text-left">HP (mm)</th><th className="p-2 text-left">SPT</th>
                      <th className="p-2 text-left">SM</th><th className="p-2 text-left">BB–BA</th><th className="p-2 text-left">SR</th><th className="p-2 text-left">%K</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewMat.lkmSummary.table1.map((r) => (
                      <tr key={r.tool} className="border-t">
                        <td className="p-2 font-semibold">{r.tool}</td><td className="p-2 font-mono">{r.hp}</td><td className="p-2 font-mono">{r.spt}</td>
                        <td className="p-2 font-mono text-slate-500">{r.sm || '...'}</td><td className="p-2 font-mono text-slate-500">{r.range || '...'}</td>
                        <td className="p-2 font-mono text-slate-500">{r.sr || '...'}</td><td className="p-2 font-mono text-slate-500">{r.k || '...'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <div className="font-bold text-[#0B2545] mb-1.5">Tabel 2. Keputusan Inspeksi Sampel Poros (BB = 24,95 mm; BA = 25,05 mm)</div>
              <div className="overflow-x-auto">
                <table className="w-full border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100">
                    <tr><th className="p-2 text-left">Kode Sampel</th><th className="p-2 text-left">Hasil Ukur (mm)</th><th className="p-2 text-left">Selisih</th><th className="p-2 text-left">Status PASS/REJECT</th><th className="p-2 text-left">Alasan Teknis</th></tr>
                  </thead>
                  <tbody>
                    {previewMat.lkmSummary.table2.map((r) => (
                      <tr key={r.code} className="border-t">
                        <td className="p-2 font-mono font-bold">{r.code}</td><td className="p-2 font-mono">{r.hp}</td>
                        <td className="p-2 text-slate-400">...</td><td className="p-2 text-slate-400">...</td><td className="p-2 text-slate-400">...</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {previewMat?.type === 'video' && (
          <div className="aspect-video rounded-2xl bg-[#0B2545] text-white flex flex-col items-center justify-center p-6 text-center">
            <Play className="w-12 h-12 text-[#F97316] mb-2" />
            <div className="font-bold">Video Pembelajaran Akurasi, Presisi & Otomasi QC</div>
          </div>
        )}
        {previewMat?.type === 'tool' && (
          <div className="space-y-4">
            <ToleranceCalculator />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {previewMat.links?.map((lk) => (
                <a key={lk.label} href={lk.url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-xl border hover:border-cyan-500 text-xs font-semibold flex justify-between items-center">
                  <span>{lk.label}</span><ExternalLink className="w-3.5 h-3.5 text-cyan-600" />
                </a>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Edit Materi (Pengajar/Admin) */}
      <Modal
        open={!!editMat}
        onClose={() => setEditMat(null)}
        title="Edit Materi Pembelajaran"
        maxWidth="max-w-lg"
        footer={
          <>
            <button onClick={() => setEditMat(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Batal</button>
            <button onClick={saveEdit} className="px-4 py-2 rounded-xl bg-[#F97316] text-white text-xs font-bold">Simpan Perubahan</button>
          </>
        }
      >
        <form onSubmit={saveEdit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold block mb-1">Judul Materi</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-xl" required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold block mb-1">Kategori / Badge</label>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="font-bold block mb-1">Durasi</label>
              <input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
          </div>
          <div>
            <label className="font-bold block mb-1">URL Tautan Eksternal (Opsional)</label>
            <input value={form.externalUrl} onChange={(e) => setForm({ ...form, externalUrl: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 border rounded-xl font-mono" />
          </div>
          <div>
            <label className="font-bold block mb-1">Deskripsi Ringkas</label>
            <textarea rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ==========================================================================
   11. MODUL UJIAN & KUIS (Pre-Test Google Form, Kuis Harian, Sumatif LIVE)
   ========================================================================== */
const ExamsView = ({ currentUser, initialGradingId, onClearGradingId }) => {
  const { db, updateDB, notify, addLog } = useLMS();
  const isStaff = currentUser.role === 'guru' || currentUser.role === 'admin';
  const [tab, setTab] = useState('sumatif'); // pretest | kuis | sumatif

  // State Koreksi Manual Guru
  const [gradingId, setGradingId] = useState(initialGradingId || null);
  const [score51, setScore51] = useState(0);
  const [score52, setScore52] = useState(0);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (initialGradingId) {
      setTab('sumatif');
      openGrading(initialGradingId);
      onClearGradingId?.();
    }
  }, [initialGradingId]);

  const openGrading = (sid) => {
    const att = db.summativeAttempts?.[sid];
    if (!att) return;
    setGradingId(sid);
    setScore51(att.partBScore?.s1 ?? 0);
    setScore52(att.partBScore?.s2 ?? 0);
    setFeedback(att.partBScore?.feedback || '');
  };

  const saveGrading = () => {
    const s1 = Math.min(10, Math.max(0, Number(score51) || 0));
    const s2 = Math.min(10, Math.max(0, Number(score52) || 0));
    const totalB = s1 + s2;
    updateDB((prev) => {
      const att = prev.summativeAttempts?.[gradingId];
      if (!att) return prev;
      return {
        ...prev,
        summativeAttempts: {
          ...prev.summativeAttempts,
          [gradingId]: {
            ...att,
            status: 'dinilai',
            partBScore: { s1, s2, total: totalB, feedback },
            totalScore: (att.partAScore || 0) + totalB,
          },
        },
      };
    });
    const stu = db.students.find((s) => s.id === gradingId);
    addLog(currentUser.name, currentUser.classId, currentUser.role, `Menilai uraian Bagian B milik ${stu?.name || 'murid'}`);
    notify('Nilai uraian Bagian B disimpan!', 'success');
    setGradingId(null);
  };

  // State Ujian Murid (tersinkronisasi live ke localStorage)
  const myAttempt = !isStaff ? db.summativeAttempts?.[currentUser.id] : null;
  const isRunning = myAttempt?.status === 'sedang_mengerjakan';
  const [currentQ, setCurrentQ] = useState(myAttempt?.currentQuestion || 1);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const sanitizedExam = useMemo(
    () => getSanitizedExamForStudent(db.summativeExam, isStaff || db.settings.releaseGrades),
    [db.summativeExam, isStaff, db.settings.releaseGrades]
  );

  // Timer hitung mundur real-time + simpan sisa waktu
  useEffect(() => {
    if (isStaff || !isRunning) return;
    const timer = setInterval(() => {
      updateDB((prev) => {
        const att = prev.summativeAttempts?.[currentUser.id];
        if (!att || att.status !== 'sedang_mengerjakan') return prev;
        const nextSec = Math.max(0, (att.remainingSeconds || 0) - 1);
        if (nextSec === 0) {
          let scoreA = 0;
          prev.summativeExam.partA.forEach((q) => {
            if (att.mcAnswers?.[q.id] === q.correctKey) scoreA += q.points;
          });
          return {
            ...prev,
            summativeAttempts: {
              ...prev.summativeAttempts,
              [currentUser.id]: {
                ...att,
                status: 'menunggu_koreksi',
                remainingSeconds: 0,
                submittedAt: new Date().toISOString(),
                partAScore: scoreA,
              },
            },
          };
        }
        return {
          ...prev,
          summativeAttempts: {
            ...prev.summativeAttempts,
            [currentUser.id]: { ...att, remainingSeconds: nextSec },
          },
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isStaff, isRunning, currentUser.id]);

  const startSummative = () => {
    const now = new Date().toISOString();
    const newAttempt = {
      status: 'sedang_mengerjakan',
      startedAt: now,
      submittedAt: null,
      lastActivityAt: now,
      currentQuestion: 1,
      remainingSeconds: db.summativeExam.durationMinutes * 60,
      mcAnswers: {},
      flagged: {},
      essayAnswers: {
        s5_1_js_sm: '', s5_1_js_sr: '', s5_1_js_k: '',
        s5_1_ms_sm: '', s5_1_ms_sr: '', s5_1_ms_k: '',
        s5_1_text: '', s5_2_s1_status: '', s5_2_s2_status: '', s5_2_reason: '',
      },
      partAScore: 0,
      partBScore: null,
      totalScore: null,
    };
    updateDB((prev) => ({
      ...prev,
      summativeAttempts: { ...prev.summativeAttempts, [currentUser.id]: newAttempt },
      students: prev.students.map((s) => (s.id === currentUser.id ? { ...s, lastActiveAt: now, lastAction: 'Memulai Asesmen Sumatif' } : s)),
    }));
    addLog(currentUser.name, currentUser.classId, 'murid', 'Memulai Asesmen Sumatif');
    setCurrentQ(1);
    notify('Ujian dimulai! Progres Anda tersimpan otomatis secara live.', 'info');
  };

  const updateMC = (qId, key) => {
    const now = new Date().toISOString();
    updateDB((prev) => {
      const att = prev.summativeAttempts?.[currentUser.id];
      if (!att) return prev;
      return {
        ...prev,
        summativeAttempts: {
          ...prev.summativeAttempts,
          [currentUser.id]: {
            ...att,
            lastActivityAt: now,
            currentQuestion: qId,
            mcAnswers: { ...att.mcAnswers, [qId]: key },
          },
        },
        students: prev.students.map((s) => (s.id === currentUser.id ? { ...s, lastActiveAt: now, lastAction: `Menjawab Soal Sumatif ${qId}` } : s)),
      };
    });
  };

  const updateEssay = (field, val) => {
    const now = new Date().toISOString();
    updateDB((prev) => {
      const att = prev.summativeAttempts?.[currentUser.id];
      if (!att) return prev;
      return {
        ...prev,
        summativeAttempts: {
          ...prev.summativeAttempts,
          [currentUser.id]: {
            ...att,
            lastActivityAt: now,
            currentQuestion: 5,
            essayAnswers: { ...att.essayAnswers, [field]: val },
          },
        },
        students: prev.students.map((s) => (s.id === currentUser.id ? { ...s, lastActiveAt: now, lastAction: 'Mengisi Uraian Soal 5' } : s)),
      };
    });
  };

  const toggleFlag = (qNum) => {
    updateDB((prev) => {
      const att = prev.summativeAttempts?.[currentUser.id];
      if (!att) return prev;
      return {
        ...prev,
        summativeAttempts: {
          ...prev.summativeAttempts,
          [currentUser.id]: { ...att, flagged: { ...att.flagged, [qNum]: !att.flagged?.[qNum] } },
        },
      };
    });
  };

  const submitSummative = () => {
    const now = new Date().toISOString();
    updateDB((prev) => {
      const att = prev.summativeAttempts?.[currentUser.id];
      if (!att) return prev;
      let scoreA = 0;
      prev.summativeExam.partA.forEach((q) => {
        if (att.mcAnswers?.[q.id] === q.correctKey) scoreA += q.points;
      });
      return {
        ...prev,
        summativeAttempts: {
          ...prev.summativeAttempts,
          [currentUser.id]: { ...att, status: 'menunggu_koreksi', submittedAt: now, partAScore: scoreA },
        },
        students: prev.students.map((s) => (s.id === currentUser.id ? { ...s, lastActiveAt: now, lastAction: 'Mengumpulkan Asesmen Sumatif' } : s)),
      };
    });
    addLog(currentUser.name, currentUser.classId, 'murid', 'Mengumpulkan Asesmen Sumatif');
    setConfirmSubmit(false);
    notify('Jawaban berhasil dikumpulkan! Menunggu koreksi & rilis nilai dari Guru.', 'success');
  };

  // Pre-Test handlers
  const handleOpenPreTest = () => {
    if (isStaff) return;
    const now = new Date().toISOString();
    updateDB((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === currentUser.id && s.preTestStatus !== 'selesai'
          ? { ...s, preTestStatus: 'dibuka', preTestOpenedAt: s.preTestOpenedAt || now, lastActiveAt: now, lastAction: 'Membuka Asesmen Diagnostik (Pre-Test)' }
          : s
      ),
    }));
    addLog(currentUser.name, currentUser.classId, 'murid', 'Membuka tautan Google Form Pre-Test');
  };

  const handleCompletePreTest = () => {
    const now = new Date().toISOString();
    updateDB((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === currentUser.id
          ? { ...s, preTestStatus: 'selesai', preTestCompletedAt: now, lastActiveAt: now, lastAction: 'Menyelesaikan Pre-Test Diagnostik' }
          : s
      ),
    }));
    addLog(currentUser.name, currentUser.classId, 'murid', 'Menandai selesai Pre-Test Diagnostik');
    notify('Status Pre-Test Anda ditandai SELESAI!', 'success');
  };

  // Kuis Harian live
  const myQuiz = !isStaff ? db.dailyQuizAttempts?.[currentUser.id] || { status: 'belum_mulai', answers: {}, answeredCount: 0, score: null } : null;
  const answerDailyQuiz = (qId, oi) => {
    updateDB((prev) => {
      const cur = prev.dailyQuizAttempts?.[currentUser.id] || { status: 'sedang_mengerjakan', answers: {}, answeredCount: 0, score: null };
      const nextAns = { ...cur.answers, [qId]: oi };
      return {
        ...prev,
        dailyQuizAttempts: {
          ...prev.dailyQuizAttempts,
          [currentUser.id]: { ...cur, status: 'sedang_mengerjakan', answers: nextAns, answeredCount: Object.keys(nextAns).length },
        },
      };
    });
  };
  const submitDailyQuiz = () => {
    let benar = 0;
    db.dailyQuiz.forEach((q) => {
      if (myQuiz.answers?.[q.id] === q.correctIndex) benar++;
    });
    const score = Math.round((benar / db.dailyQuiz.length) * 100);
    updateDB((prev) => ({
      ...prev,
      dailyQuizAttempts: {
        ...prev.dailyQuizAttempts,
        [currentUser.id]: { ...myQuiz, status: 'selesai', score, completedAt: new Date().toISOString() },
      },
    }));
    addLog(currentUser.name, currentUser.classId, 'murid', `Menyelesaikan Kuis Harian (Skor: ${score})`);
    notify(`Kuis Harian selesai! Skor Anda: ${score}`, 'success');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0B2545]">Ujian & Kuis</h2>
        <p className="text-xs text-slate-500">Asesmen Diagnostik Awal, Kuis Harian, dan Asesmen Sumatif.</p>
      </div>

      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          { id: 'pretest', label: 'Pre-Test (Diagnostik Awal)' },
          { id: 'kuis', label: 'Kuis Harian / Latihan' },
          { id: 'sumatif', label: 'Post-Test / Asesmen Sumatif' },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-xl text-xs font-semibold ${tab === t.id ? 'bg-[#0B2545] text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB PRE-TEST */}
      {tab === 'pretest' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#0B2545]">Asesmen Diagnostik Awal (Google Form)</h3>
              <p className="text-xs text-slate-600 mt-1">Kerjakan formulir diagnostik ini sebelum mempelajari materi utama.</p>
            </div>
            {!isStaff && (
              <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                currentUser.preTestStatus === 'selesai' ? 'bg-emerald-100 text-emerald-700' : currentUser.preTestStatus === 'dibuka' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
              }`}>
                Status: {currentUser.preTestStatus.replace('_', ' ')}
              </span>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-slate-700 break-all">{db.settings.preTestUrl}</span>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => { navigator.clipboard?.writeText(db.settings.preTestUrl); notify('Tautan Pre-Test disalin!', 'success'); }} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold flex items-center gap-1.5">
                <Copy className="w-3.5 h-3.5" /> Salin Tautan
              </button>
              <a
                href={db.settings.preTestUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenPreTest}
                className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                Buka Asesmen Diagnostik (Google Form) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
            <div className="px-4 py-2 bg-slate-100 text-[11px] text-slate-600">
              Jika formulir tidak muncul di kotak pratinjau karena kebijakan browser, silakan klik tombol <strong>Buka Asesmen Diagnostik (Google Form)</strong> di atas.
            </div>
            <iframe title="Pre-Test Google Form" src={db.settings.preTestUrl} className="w-full h-72 border-0 bg-white" />
          </div>

          {!isStaff && currentUser.preTestStatus !== 'selesai' && (
            <button onClick={handleCompletePreTest} className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Saya Sudah Mengerjakan Pre-Test
            </button>
          )}
        </div>
      )}

      {/* TAB KUIS HARIAN */}
      {tab === 'kuis' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-[#0B2545]">Kuis Harian / Latihan (2 Soal Otomatis)</h3>
          {db.dailyQuiz.map((q, i) => (
            <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <p className="text-sm font-semibold text-slate-800">{i + 1}. {q.question}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oi) => {
                  const picked = !isStaff && myQuiz.answers?.[q.id] === oi;
                  const done = !isStaff && myQuiz.status === 'selesai';
                  const ok = oi === q.correctIndex;
                  let cls = 'bg-white border-slate-200 text-slate-700';
                  if (done && ok) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold';
                  else if (done && picked && !ok) cls = 'bg-red-50 border-red-400 text-red-800';
                  else if (picked) cls = 'bg-cyan-50 border-cyan-500 text-[#0B2545] font-bold';
                  return (
                    <button key={oi} disabled={isStaff || done} onClick={() => answerDailyQuiz(q.id, oi)} className={`p-2.5 rounded-xl border text-left text-xs ${cls}`}>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {(!isStaff && myQuiz.status === 'selesai') && (
                <div className="text-xs text-slate-600 bg-white p-2 rounded-lg border"><strong>Pembahasan:</strong> {q.explanation}</div>
              )}
            </div>
          ))}
          {!isStaff && myQuiz.status !== 'selesai' && (
            <button onClick={submitDailyQuiz} className="px-5 py-2.5 rounded-xl bg-[#F97316] text-white text-xs font-bold">
              Periksa & Simpan Skor Kuis
            </button>
          )}
        </div>
      )}

      {/* TAB ASESMEN SUMATIF */}
      {tab === 'sumatif' && (
        <>
          {isStaff ? (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[#0B2545]">Sakelar Keamanan: Rilis Nilai & Pembahasan ke Murid</h3>
                  <p className="text-xs text-slate-500">Selama OFF, kunci jawaban, pembahasan PG, dan rubrik uraian tidak tampil di sisi murid.</p>
                </div>
                <button
                  onClick={() => {
                    const next = !db.settings.releaseGrades;
                    updateDB((p) => ({ ...p, settings: { ...p.settings, releaseGrades: next } }));
                    notify(next ? 'Nilai & pembahasan DIRILIS ke murid.' : 'Nilai & pembahasan DISEMBUNYIKAN.', next ? 'success' : 'warning');
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 ${db.settings.releaseGrades ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-800'}`}
                >
                  {db.settings.releaseGrades ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  {db.settings.releaseGrades ? 'DIRILIS (ON)' : 'TERSEMBUNYI (OFF)'}
                </button>
              </div>
              <LiveStudentMonitor currentUser={currentUser} onJumpToGrading={openGrading} />
            </div>
          ) : isRunning ? (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
              <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b pb-3">
                  <span className="text-xs font-bold uppercase text-cyan-700">
                    {currentQ <= 4 ? `Bagian A — Pilihan Ganda (Soal ${currentQ})` : 'Bagian B — Uraian HOTS (Soal 5)'}
                  </span>
                  <div className={`px-3 py-1 rounded-xl font-mono font-bold text-sm flex items-center gap-1.5 ${
                    myAttempt.remainingSeconds < 300 ? 'bg-red-100 text-red-700' : 'bg-cyan-50 text-cyan-800'
                  }`}>
                    <Clock className="w-4 h-4" /> {formatTimer(myAttempt.remainingSeconds)}
                  </div>
                </div>

                {currentQ <= 4 ? (() => {
                  const q = sanitizedExam.partA.find((x) => x.id === currentQ);
                  return (
                    <div className="space-y-4">
                      <div className="text-xs font-semibold text-slate-500">{q.level} • {q.points} Poin</div>
                      <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed">{q.question}</p>
                      <div className="space-y-2.5">
                        {q.options.map((opt) => {
                          const picked = myAttempt.mcAnswers?.[q.id] === opt.key;
                          return (
                            <button
                              key={opt.key}
                              onClick={() => updateMC(q.id, opt.key)}
                              className={`w-full p-3.5 rounded-xl border text-left text-sm flex items-start gap-3 ${
                                picked ? 'bg-cyan-50 border-cyan-500 text-[#0B2545] font-semibold' : 'bg-white border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${picked ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{opt.key}</span>
                              <span>{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })() : (
                  <div className="space-y-4 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border text-slate-700">
                      <strong>Konteks ({sanitizedExam.partB.level}):</strong> {sanitizedExam.partB.context}
                    </div>
                    <div className="space-y-2">
                      <div className="font-bold text-sm text-[#0B2545]">{sanitizedExam.partB.sub51.title}</div>
                      <p>{sanitizedExam.partB.sub51.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl border space-y-2">
                          <div className="font-bold">Jangka Sorong (SPT 0,05 mm)</div>
                          <input placeholder="SM (mm)" value={myAttempt.essayAnswers.s5_1_js_sm} onChange={(e) => updateEssay('s5_1_js_sm', e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border font-mono" />
                          <input placeholder="SR" value={myAttempt.essayAnswers.s5_1_js_sr} onChange={(e) => updateEssay('s5_1_js_sr', e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border font-mono" />
                          <input placeholder="%K" value={myAttempt.essayAnswers.s5_1_js_k} onChange={(e) => updateEssay('s5_1_js_k', e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border font-mono" />
                        </div>
                        <div className="p-3 rounded-xl border space-y-2">
                          <div className="font-bold">Mikrometer Sekrup (SPT 0,01 mm)</div>
                          <input placeholder="SM (mm)" value={myAttempt.essayAnswers.s5_1_ms_sm} onChange={(e) => updateEssay('s5_1_ms_sm', e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border font-mono" />
                          <input placeholder="SR" value={myAttempt.essayAnswers.s5_1_ms_sr} onChange={(e) => updateEssay('s5_1_ms_sr', e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border font-mono" />
                          <input placeholder="%K" value={myAttempt.essayAnswers.s5_1_ms_k} onChange={(e) => updateEssay('s5_1_ms_k', e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border font-mono" />
                        </div>
                      </div>
                      <textarea rows={2} placeholder="Penjelasan langkah perhitungan (opsional)..." value={myAttempt.essayAnswers.s5_1_text} onChange={(e) => updateEssay('s5_1_text', e.target.value)} className="w-full px-3 py-2 rounded-xl border" />
                    </div>
                    <div className="space-y-2 pt-3 border-t">
                      <div className="font-bold text-sm text-[#0B2545]">{sanitizedExam.partB.sub52.title}</div>
                      <p>{sanitizedExam.partB.sub52.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[{ k: 's5_2_s1_status', label: 'Sampel 25,04 mm' }, { k: 's5_2_s2_status', label: 'Sampel 24,94 mm' }].map((sp) => (
                          <div key={sp.k} className="p-3 rounded-xl border flex justify-between items-center">
                            <span className="font-mono font-bold">{sp.label}</span>
                            <div className="flex gap-1.5">
                              {['PASS', 'REJECT'].map((st) => (
                                <button key={st} type="button" onClick={() => updateEssay(sp.k, st)} className={`px-2.5 py-1 rounded-lg font-bold border ${myAttempt.essayAnswers[sp.k] === st ? (st === 'PASS' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white') : 'bg-slate-50 text-slate-600'}`}>
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <textarea rows={2} placeholder="Alasan matematis berdasarkan BB dan BA..." value={myAttempt.essayAnswers.s5_2_reason} onChange={(e) => updateEssay('s5_2_reason', e.target.value)} className="w-full px-3 py-2 rounded-xl border" />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-2 pt-4 border-t">
                  <button disabled={currentQ === 1} onClick={() => setCurrentQ((n) => n - 1)} className="px-4 py-2 rounded-xl border text-xs font-semibold disabled:opacity-40">Sebelumnya</button>
                  <button onClick={() => toggleFlag(currentQ)} className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 ${myAttempt.flagged?.[currentQ] ? 'bg-[#FACC15] text-slate-900' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                    <Flag className="w-3.5 h-3.5" /> Ragu-Ragu
                  </button>
                  {currentQ < 5 ? (
                    <button onClick={() => setCurrentQ((n) => n + 1)} className="px-4 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-semibold">Berikutnya</button>
                  ) : (
                    <button onClick={() => setConfirmSubmit(true)} className="px-5 py-2 rounded-xl bg-[#F97316] text-white text-xs font-bold">Kumpulkan Jawaban</button>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm h-fit space-y-3">
                <h4 className="font-bold text-sm text-[#0B2545]">Navigasi Soal</h4>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const answered = n <= 4 ? !!myAttempt.mcAnswers?.[n] : isEssayAnswered(myAttempt.essayAnswers).any;
                    const flag = !!myAttempt.flagged?.[n];
                    let cls = 'bg-slate-100 text-slate-600';
                    if (flag) cls = 'bg-[#FACC15] text-slate-900';
                    else if (answered) cls = 'bg-emerald-500 text-white';
                    return (
                      <button key={n} onClick={() => setCurrentQ(n)} className={`h-10 rounded-xl font-mono font-bold text-sm ${cls} ${currentQ === n ? 'ring-2 ring-[#0B2545]' : ''}`}>{n}</button>
                    );
                  })}
                </div>
                <button onClick={() => setConfirmSubmit(true)} className="w-full py-2 rounded-xl bg-[#F97316] text-white text-xs font-bold">Kumpulkan Sekarang</button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0B2545]">{sanitizedExam.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">Durasi: 30 menit • Total: 100 poin (Bagian A: 80 poin • Bagian B: 20 poin)</p>
                </div>
                {!myAttempt ? (
                  <button onClick={startSummative} className="px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-sm font-bold shadow-md">
                    Mulai Asesmen Sumatif
                  </button>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Sudah Dikumpulkan</span>
                )}
              </div>

              {myAttempt && !db.settings.releaseGrades && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Jawaban Anda telah tersimpan. Skor, kunci jawaban, dan pembahasan akan tampil setelah Pengajar merilis nilai.</span>
                </div>
              )}

              {myAttempt && db.settings.releaseGrades && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-cyan-50 border"><div className="text-cyan-700">Bag. A</div><div className="text-2xl font-mono font-bold">{myAttempt.partAScore}</div></div>
                    <div className="p-3 rounded-xl bg-orange-50 border"><div className="text-orange-700">Bag. B</div><div className="text-2xl font-mono font-bold">{myAttempt.partBScore?.total ?? '-'}</div></div>
                    <div className="p-3 rounded-xl bg-emerald-50 border"><div className="text-emerald-700">Total</div><div className="text-2xl font-mono font-bold">{myAttempt.totalScore ?? '-'}</div></div>
                  </div>
                  {sanitizedExam.partA.map((q) => (
                    <div key={q.id} className="p-3 rounded-xl border bg-slate-50">
                      <div className="font-semibold">{q.id}. {q.question}</div>
                      <div className="mt-1">Jawaban Anda: <strong>{myAttempt.mcAnswers?.[q.id] || '-'}</strong> • Kunci: <strong>{q.correctKey}</strong></div>
                      <div className="text-slate-600 mt-1">Pembahasan: {q.explanation}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal Konfirmasi Submit */}
      <Modal
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        title="Konfirmasi Pengumpulan"
        maxWidth="max-w-md"
        footer={
          <>
            <button onClick={() => setConfirmSubmit(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Kembali</button>
            <button onClick={submitSummative} className="px-4 py-2 rounded-xl bg-[#F97316] text-white text-xs font-bold">Ya, Kumpulkan</button>
          </>
        }
      >
        <p className="text-sm text-slate-700">Pastikan seluruh soal Bagian A dan Bagian B sudah Anda periksa sebelum mengumpulkan.</p>
      </Modal>

      {/* Modal Koreksi Bagian B */}
      <Modal
        open={!!gradingId}
        onClose={() => setGradingId(null)}
        title="Koreksi Manual Uraian Bagian B"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button onClick={() => setGradingId(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Batal</button>
            <button onClick={saveGrading} className="px-4 py-2 rounded-xl bg-[#F97316] text-white text-xs font-bold">Simpan Nilai</button>
          </>
        }
      >
        {gradingId && db.summativeAttempts[gradingId] && (() => {
          const ea = db.summativeAttempts[gradingId].essayAnswers || {};
          return (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border">
                <strong>Jawaban 5.1:</strong> JS ({ea.s5_1_js_sm || '-'} / {ea.s5_1_js_sr || '-'} / {ea.s5_1_js_k || '-'}) • MS ({ea.s5_1_ms_sm || '-'} / {ea.s5_1_ms_sr || '-'} / {ea.s5_1_ms_k || '-'})
                <div className="mt-1 text-slate-600">{ea.s5_1_text || '-'}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-cyan-50 border border-cyan-100 text-cyan-900">{db.summativeExam.partB.sub51.rubric}</div>
              <div>Skor 5.1 (0–10): <input type="number" min={0} max={10} value={score51} onChange={(e) => setScore51(e.target.value)} className="w-20 ml-2 px-2 py-1 border rounded font-mono" /></div>

              <div className="p-3 rounded-xl bg-slate-50 border">
                <strong>Jawaban 5.2:</strong> 25,04 mm = {ea.s5_2_s1_status || '-'} | 24,94 mm = {ea.s5_2_s2_status || '-'}
                <div className="mt-1 text-slate-600">{ea.s5_2_reason || '-'}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-cyan-50 border border-cyan-100 text-cyan-900">{db.summativeExam.partB.sub52.rubric}</div>
              <div>Skor 5.2 (0–10): <input type="number" min={0} max={10} value={score52} onChange={(e) => setScore52(e.target.value)} className="w-20 ml-2 px-2 py-1 border rounded font-mono" /></div>
              <textarea rows={2} placeholder="Umpan balik untuk murid..." value={feedback} onChange={(e) => setFeedback(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};

/* ==========================================================================
   12. MODUL TUGAS LKM, ABSENSI, FORUM, PROGRES & ADMIN
   ========================================================================== */
const AssignmentsView = ({ currentUser }) => {
  const { db, updateDB, notify, addLog } = useLMS();
  const isStaff = currentUser.role === 'guru' || currentUser.role === 'admin';
  const asg = db.assignments[0];
  const mySub = db.assignmentSubmissions?.[`${asg.id}_${currentUser.id}`];
  const [fileMeta, setFileMeta] = useState(null);
  const [link, setLink] = useState(mySub?.sheetLink || '');

  const submitTask = (e) => {
    e.preventDefault();
    if (!fileMeta && !link.trim()) return notify('Pilih berkas atau cantumkan tautan Sheets.', 'error');
    const now = new Date().toISOString();
    updateDB((p) => ({
      ...p,
      assignmentSubmissions: {
        ...p.assignmentSubmissions,
        [`${asg.id}_${currentUser.id}`]: {
          fileName: fileMeta?.name || 'Tautan_Google_Sheets',
          sheetLink: link,
          status: 'Terkumpul',
          score: null,
          feedback: '',
          submittedAt: now,
        },
      },
    }));
    addLog(currentUser.name, currentUser.classId, 'murid', 'Mengumpulkan Tugas LKM');
    notify('Tugas LKM berhasil dikumpulkan!', 'success');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-[#0B2545]">Tugas & Pengumpulan Berkas</h2>
      <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-lg text-[#0B2545]">{asg.title}</h3>
        <div className="p-3 rounded-xl bg-[#0B2545] text-white font-mono text-xs flex justify-between items-center gap-2">
          <span className="truncate">{asg.formula}</span>
          <button onClick={() => { navigator.clipboard?.writeText(asg.formula); notify('Rumus disalin!', 'success'); }} className="px-2.5 py-1 rounded bg-[#F97316] font-sans font-bold shrink-0">Salin</button>
        </div>
        {!isStaff ? (
          <form onSubmit={submitTask} className="space-y-3 text-xs">
            <input type="file" accept=".xlsx,.pdf,.jpg,.png" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFileMeta({ name: f.name }); }} className="w-full" />
            <input placeholder="Tautan Google Sheets / Drive" value={link} onChange={(e) => setLink(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#F97316] text-white font-bold">Kumpulkan Tugas</button>
            {mySub && <div className="text-emerald-700 font-semibold">Status: {mySub.status} {mySub.score !== null ? `• Nilai: ${mySub.score}` : ''}</div>}
          </form>
        ) : (
          <div className="text-xs text-slate-600">
            {db.students.length === 0 ? 'Belum ada murid yang login.' : db.students.map((s) => {
              const sub = db.assignmentSubmissions?.[`${asg.id}_${s.id}`];
              return (
                <div key={s.id} className="flex justify-between items-center py-2 border-b last:border-0">
                  <span className="font-semibold">{s.name} ({s.classId})</span>
                  <span>{sub ? `${sub.fileName} — ${sub.status}` : 'Belum mengumpulkan'}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const AttendanceView = ({ currentUser }) => {
  const { db, updateDB, notify, addLog } = useLMS();
  const isStaff = currentUser.role === 'guru' || currentUser.role === 'admin';
  const myAtt = db.attendance?.[currentUser.id];

  const markPresent = () => {
    const t = formatTimeWIB(new Date().toISOString());
    updateDB((p) => ({ ...p, attendance: { ...p.attendance, [currentUser.id]: { status: 'Hadir', time: t } } }));
    addLog(currentUser.name, currentUser.classId, 'murid', 'Mencatat kehadiran: Hadir');
    notify('Kehadiran berhasil dicatat!', 'success');
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-[#0B2545]">Absensi & Jadwal</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { p: 'Pendahuluan', d: '15 Menit', t: 'Apersepsi & Pre-Test' },
          { p: 'Inti (PBL)', d: '65 Menit', t: 'LKM Poros CNC & Diskusi' },
          { p: 'Penutup', d: '10 Menit', t: 'Refleksi & Sumatif' },
        ].map((x) => (
          <div key={x.p} className="bg-white rounded-2xl border p-4 shadow-sm">
            <div className="flex justify-between text-xs font-bold text-[#0B2545]"><span>{x.p}</span><span className="font-mono text-[#F97316]">{x.d}</span></div>
            <div className="text-xs text-slate-500 mt-1">{x.t}</div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border p-5 shadow-sm">
        {!isStaff ? (
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="text-sm font-bold">Status Kehadiran: <span className="text-emerald-600">{myAtt?.status || 'Belum Absen'}</span></div>
            <button onClick={markPresent} disabled={myAtt?.status === 'Hadir'} className="px-4 py-2 rounded-xl bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold">
              {myAtt?.status === 'Hadir' ? 'Sudah Hadir' : 'Catat Hadir'}
            </button>
          </div>
        ) : (
          <div className="text-xs">
            {db.students.length === 0 ? 'Belum ada murid login.' : db.students.map((s) => (
              <div key={s.id} className="flex justify-between py-2 border-b last:border-0">
                <span className="font-semibold">{s.name} ({s.classId})</span>
                <span className="font-bold text-emerald-700">{db.attendance?.[s.id]?.status || 'Belum'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ForumView = ({ currentUser }) => {
  const { db, updateDB, notify } = useLMS();
  const [reply, setReply] = useState({});
  const vc = db.settings.virtualClass;

  const sendReply = (tid) => {
    const txt = (reply[tid] || '').trim();
    if (!txt) return;
    updateDB((p) => ({
      ...p,
      forumTopics: p.forumTopics.map((t) =>
        t.id === tid ? { ...t, replies: [...t.replies, { id: `r-${Date.now()}`, authorName: currentUser.name, content: txt }] } : t
      ),
    }));
    setReply({ ...reply, [tid]: '' });
    notify('Balasan dikirim.', 'success');
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-[#0B2545]">Forum Diskusi & Kelas Virtual</h2>
      <div className="rounded-2xl bg-[#0B2545] text-white p-5 flex flex-wrap justify-between items-center gap-3">
        <div>
          <div className="text-xs text-emerald-300 font-bold">{vc.status} • {vc.platform}</div>
          <div className="font-bold text-base">{vc.title}</div>
          <div className="text-xs text-cyan-200">{vc.schedule}</div>
        </div>
        <a href={vc.meetingUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-xl bg-cyan-500 text-white text-xs font-bold">Gabung Kelas Virtual</a>
      </div>
      {db.forumTopics.map((t) => (
        <div key={t.id} className="bg-white rounded-2xl border p-5 shadow-sm space-y-3 text-xs">
          <div className="font-bold text-sm text-[#0B2545]">{t.title}</div>
          <p className="text-slate-700">{t.content}</p>
          {t.replies.map((r) => (
            <div key={r.id} className="p-2.5 rounded-lg bg-slate-50 border ml-3"><strong>{r.authorName}:</strong> {r.content}</div>
          ))}
          <div className="flex gap-2">
            <input placeholder="Tulis balasan..." value={reply[t.id] || ''} onChange={(e) => setReply({ ...reply, [t.id]: e.target.value })} className="flex-1 px-3 py-1.5 border rounded-xl" />
            <button onClick={() => sendReply(t.id)} className="px-3.5 py-1.5 rounded-xl bg-[#0B2545] text-white font-semibold">Kirim</button>
          </div>
        </div>
      ))}
    </div>
  );
};

const ProgressView = ({ currentUser, onJumpToGrading }) => {
  const { db, notify } = useLMS();
  const isStaff = currentUser.role === 'guru' || currentUser.role === 'admin';
  const [certOpen, setCertOpen] = useState(false);

  if (!isStaff) {
    const m = computeStudentMetrics(currentUser, db);
    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-[#0B2545]">Pelacakan Progres & e-Sertifikat</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
          <div className="bg-white p-4 rounded-2xl border"><div className="text-xs text-slate-500">Progres Modul</div><div className="text-2xl font-mono font-bold text-cyan-600">{m.progressPct}%</div></div>
          <div className="bg-white p-4 rounded-2xl border"><div className="text-xs text-slate-500">Tugas LKM</div><div className="text-2xl font-mono font-bold">{m.lkmScore ?? '-'}</div></div>
          <div className="bg-white p-4 rounded-2xl border"><div className="text-xs text-slate-500">Sumatif</div><div className="text-2xl font-mono font-bold">{db.settings.releaseGrades ? (m.sumatifTotal ?? '-') : 'Terkunci'}</div></div>
          <div className="bg-[#0B2545] text-white p-4 rounded-2xl"><div className="text-xs text-cyan-200">Nilai Akhir</div><div className="text-2xl font-mono font-bold">{db.settings.releaseGrades ? (m.finalScore ?? '-') : '-'}</div></div>
        </div>
        <div className="bg-white rounded-2xl border p-6 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h3 className="font-bold text-[#0B2545]">e-Sertifikat Kompetensi</h3>
            <p className="text-xs text-slate-500">Terbuka otomatis jika progres ≥ 80%, nilai akhir ≥ 75, dan nilai sudah dirilis guru.</p>
          </div>
          <button disabled={!m.certEligible} onClick={() => setCertOpen(true)} className="px-5 py-2.5 rounded-xl bg-[#F97316] disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Lihat & Cetak e-Sertifikat
          </button>
        </div>
        <Modal open={certOpen} onClose={() => setCertOpen(false)} title="Preview e-Sertifikat" maxWidth="max-w-3xl" footer={<button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-bold">Cetak / Simpan PDF</button>}>
          <div className="print-area border-8 border-double border-[#0B2545] p-8 rounded-xl text-center space-y-3 bg-white">
            <div className="flex justify-center"><BlueprintLogo size={52} /></div>
            <div className="text-xs font-mono tracking-widest text-[#F97316] font-bold">SERTIFIKAT KOMPETENSI</div>
            <h2 className="text-3xl font-extrabold text-[#0B2545]">{currentUser.name}</h2>
            <p className="text-sm text-slate-600">{currentUser.classId} • Nilai Akhir: <strong>{m.finalScore}</strong></p>
          </div>
        </Modal>
      </div>
    );
  }

  const rows = (db.students || []).map((s) => ({ ...s, ...computeStudentMetrics(s, db) }));
  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2 className="text-xl font-bold text-[#0B2545]">Progres & Pelaporan Kelas</h2>
        <button onClick={() => { exportCSV(rows); notify('Rekap CSV berhasil diunduh.', 'success'); }} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5">
          <Download className="w-4 h-4" /> Ekspor CSV
        </button>
      </div>
      <LiveStudentMonitor currentUser={currentUser} onJumpToGrading={onJumpToGrading} />
    </div>
  );
};

const AdminView = () => {
  const { db, updateDB, notify, resetAll } = useLMS();
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-[#0B2545]">Panel Manajemen Admin</h2>
      <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-3 text-xs">
        <div>
          <label className="font-bold block mb-1">Sandi Login Kelas Murid</label>
          <input value={db.settings.studentPassword} onChange={(e) => updateDB((p) => ({ ...p, settings: { ...p.settings, studentPassword: e.target.value } }))} className="w-full max-w-sm px-3 py-2 border rounded-xl font-mono" />
        </div>
        <div>
          <label className="font-bold block mb-1">URL Google Form Pre-Test (Diagnostik)</label>
          <input value={db.settings.preTestUrl} onChange={(e) => updateDB((p) => ({ ...p, settings: { ...p.settings, preTestUrl: e.target.value } }))} className="w-full px-3 py-2 border rounded-xl font-mono" />
        </div>
        <div className="pt-2">
          <button onClick={() => { resetAll(); notify('Database qclearn_tp_v2_db berhasil direset ke kondisi awal (0 murid).', 'info'); }} className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Reset Data (Kosongkan Murid)
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   13. KOMPONEN UTAMA (`App`)
   ========================================================================== */
export default function App() {
  const [db, setDB] = useState(() => storageService.loadDB());
  const [session, setSession] = useState(null); // { id, role }
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [jumpGradingId, setJumpGradingId] = useState(null);

  // Sinkronisasi lintas tab browser (Guru tab 1, Murid tab 2)
  useEffect(() => {
    return storageService.subscribeChanges((nextDB) => setDB(nextDB));
  }, []);

  const refreshFromStorage = () => {
    setDB(storageService.loadDB());
  };

  const notify = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  };

  const updateDB = (updater) => {
    setDB((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      storageService.saveDB(next);
      return next;
    });
  };

  const addLog = (actor, classId, role, action) => {
    const time = formatTimeWIB(new Date().toISOString());
    updateDB((prev) => ({
      ...prev,
      activityLogs: [{ id: `log-${Date.now()}-${Math.random()}`, time, actor, classId, role, action }, ...(prev.activityLogs || [])].slice(0, 50),
    }));
  };

  const resetAll = () => {
    const fresh = storageService.resetDB();
    setDB(fresh);
    setSession(null);
  };

  const currentUser = useMemo(() => {
    if (!session) return null;
    if (session.role === 'murid') return (db.students || []).find((s) => s.id === session.id) || null;
    return (db.users || []).find((u) => u.id === session.id) || null;
  }, [session, db]);

  const navItems = useMemo(() => {
    const list = [
      { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
      { id: 'materials', label: 'Materi & Modul', icon: BookOpen },
      { id: 'exams', label: 'Ujian & Kuis', icon: ClipboardCheck },
      { id: 'assignments', label: 'Tugas LKM', icon: FileSpreadsheet },
      { id: 'attendance', label: 'Absensi & Jadwal', icon: CalendarCheck },
      { id: 'forum', label: 'Forum & Virtual', icon: MessageSquare },
      { id: 'progress', label: 'Progres & Laporan', icon: Award },
    ];
    if (currentUser?.role === 'admin') list.push({ id: 'admin', label: 'Panel Admin', icon: Settings });
    return list;
  }, [currentUser?.role]);

  const handleJumpToGrading = (sid) => {
    setJumpGradingId(sid);
    setActiveMenu('exams');
  };

  return (
    <LMSContext.Provider value={{ db, updateDB, notify, addLog, resetAll, refreshFromStorage }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: fixed; left: 0; top: 0; width: 100%; margin: 0; }
          .no-print { display: none !important; }
        }
      `}</style>

      {!currentUser ? (
        <LoginPage onLogin={(sess) => { setSession(sess); setActiveMenu('dashboard'); }} />
      ) : (
        <div className="min-h-screen flex bg-[#F4F7FB] text-slate-800">
          {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden" />}
          <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0B2545] text-white flex flex-col transition-transform no-print ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
            <div className="p-5 flex items-center gap-3 border-b border-white/10">
              <BlueprintLogo size={38} />
              <div className="min-w-0">
                <div className="font-extrabold text-base truncate">{db.settings.platformName}</div>
                <div className="text-[10px] text-cyan-300 truncate">Teknik Pemesinan</div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden"><X className="w-5 h-5" /></button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((it) => (
                <button key={it.id} onClick={() => { setActiveMenu(it.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${activeMenu === it.id ? 'bg-[#F97316] text-white' : 'text-slate-300 hover:bg-white/10'}`}>
                  <it.icon className="w-4 h-4 shrink-0" /><span>{it.label}</span>
                </button>
              ))}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button onClick={() => setSession(null)} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-red-300 hover:bg-red-500/15">
                <LogOut className="w-4 h-4" /> Keluar
              </button>
            </div>
          </aside>

          <div className="flex-1 flex flex-col min-w-0">
            <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-3 min-w-0">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100"><Menu className="w-5 h-5" /></button>
                <h1 className="font-bold text-[#0B2545] text-sm sm:text-base truncate">{navItems.find((n) => n.id === activeMenu)?.label}</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#0B2545] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {currentUser.avatarInitials || getInitials(currentUser.name)}
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-xs font-bold text-slate-800">{currentUser.name}</div>
                  <span className={`text-[10px] px-1.5 rounded-full border font-semibold ${getRoleBadgeClass(currentUser.role)}`}>
                    {getRoleLabel(currentUser.role)}{currentUser.role === 'murid' ? ` • ${currentUser.classId}` : ''}
                  </span>
                </div>
              </div>
            </header>

            <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
              {activeMenu === 'dashboard' && <DashboardView currentUser={currentUser} onNavigate={setActiveMenu} onJumpToGrading={handleJumpToGrading} />}
              {activeMenu === 'materials' && <MaterialsView currentUser={currentUser} />}
              {activeMenu === 'exams' && <ExamsView currentUser={currentUser} initialGradingId={jumpGradingId} onClearGradingId={() => setJumpGradingId(null)} />}
              {activeMenu === 'assignments' && <AssignmentsView currentUser={currentUser} />}
              {activeMenu === 'attendance' && <AttendanceView currentUser={currentUser} />}
              {activeMenu === 'forum' && <ForumView currentUser={currentUser} />}
              {activeMenu === 'progress' && <ProgressView currentUser={currentUser} onJumpToGrading={handleJumpToGrading} />}
              {activeMenu === 'admin' && currentUser.role === 'admin' && <AdminView />}
            </main>
          </div>
        </div>
      )}

      <ToastStack toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </LMSContext.Provider>
  );
}
