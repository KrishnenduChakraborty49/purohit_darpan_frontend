import { useState, useEffect, useRef, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { useAuthStore } from '../../store/authStore';
import axiosInstance from '../../api/axiosInstance';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, ExternalLink, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Use a CDN worker for PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function PDFViewer({ step, puja, onComplete, progress, onMarkCurrentStep, onResetProgress }) {
  const { user } = useAuthStore();
  const resource = step?.pdfResource;
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.1);
  const [selectedAnnotation, setSelectedAnnotation] = useState('');
  const [showAnnotationInput, setShowAnnotationInput] = useState(false);
  const [clickPos, setClickPos] = useState({ x: 0.5, y: 0.5 });
  const iframeRef = useRef(null);

  const fileUrl = resource?.fileUrl;

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    if (numPages <= 1) onComplete?.();
  };

  const prevPage = () => setPageNumber(Math.max(1, pageNumber - 1));
  const nextPage = () => {
    const next = Math.min(numPages || 1, pageNumber + 1);
    setPageNumber(next);
    if (next >= (numPages || 1)) onComplete?.();
  };
  const zoomIn = () => setScale(Math.min(2.5, scale + 0.2));
  const zoomOut = () => setScale(Math.max(0.5, scale - 0.2));

  const handlePageClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setClickPos({ x, y });
    setShowAnnotationInput(true);
  };

  const saveAnnotation = async () => {
    if (!resource || !user) return;
    try {
      await axiosInstance.post('/bookmarks/pdf-page', {
        userId: user.userId,
        resourceId: resource.id,
        pageNumber,
        annotationText: selectedAnnotation,
        x: clickPos.x,
        y: clickPos.y,
      });
      setSelectedAnnotation('');
      setShowAnnotationInput(false);
      toast.success('Annotation saved 🔖');
    } catch {
      toast.error('Failed to save annotation');
    }
  };

  // Detect Puja guide metadata cleanly for all 6 major pujas
  // Check Durga before Kali so "কালিকা-পুরাণীয় দুর্গাপূজাপদ্ধতি" matches Durga, never Kali.
  const pujaText = [puja?.name, puja?.nameDevanagari].filter(Boolean).join(' ').toLowerCase();
  const stepText = [step?.title, step?.titleBengali, step?.description, resource?.title, fileUrl]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const GUIDE_CATALOG = {
    durga: {
      url: '/docs/durga_puja_guide.html',
      title: 'শ্রীশ্রীদুর্গাপূজাপদ্ধতি — সম্পূর্ণ গাইড',
      subtitle: 'শ্রীগণপতি বিদ্যারত্ন ও শ্রীআশুতোষ তর্কতীর্থ সম্পাদিত (১৩৩০ বঙ্গাব্দ) · ২৪ ধাপ, নবপত্রিকা, ন্যাস, হোম, বলি ও পুষ্পাঞ্জলি',
      bg: 'bg-[#0c0605]',
      originalPdf: '/pdfs/durga-puja-paddhati.pdf',
      keywords: ['durga', 'দুর্গা', 'दुर्गा', 'নবপত্রিকা', 'সন্ধিপূজা'],
    },
    kali: {
      url: '/docs/kali_puja_guide.html',
      title: 'শ্রীশ্রীদক্ষিণকালী পূজা পদ্ধতি — সম্পূর্ণ গাইড',
      subtitle: 'পণ্ডিত শ্যামাচরণ সাংখ্যতীর্থ সংকলিত · সম্পূর্ণ ৩২ ধাপ, ন্যাস, ষোড়শোপচার ও ফর্দমালা',
      bg: 'bg-[#0B0615]',
      originalPdf: null,
      keywords: ['kali', 'কালী', 'দক্ষিণকালী', 'শ্যামা', 'काली', 'কালিকা'],
    },
    saraswati: {
      url: '/docs/saraswati_puja_guide.html',
      title: 'শ্রীশ্রীসরস্বতী পূজাপদ্ধতি — সম্পূর্ণ গাইড',
      subtitle: 'বসন্ত পঞ্চমী বিধি · ১৪ ধাপ, ধ্যান, পুস্তক-লেখনী পূজা, হাতেখড়ি, পুষ্পাঞ্জলি ও ফর্দমালা',
      bg: 'bg-[#090814]',
      originalPdf: null,
      keywords: ['saraswati', 'সরস্বতী', 'सरस्वती', 'বাগদেবী', 'পঞ্চমী'],
    },
    lakshmi: {
      url: '/docs/lakshmi_puja_guide.html',
      title: 'শ্রীশ্রীলক্ষ্মী পূজাপদ্ধতি — সম্পূর্ণ গাইড',
      subtitle: 'কোজাগরী পূর্ণিমা ও গুরুবার বিধি · ১৪ ধাপ, ধ্যান, ধান-কড়ি পূজা, পুষ্পাঞ্জলি ও লক্ষ্মী পাঁচালী',
      bg: 'bg-[#060d0a]',
      originalPdf: null,
      keywords: ['lakshmi', 'laxmi', 'লক্ষ্মী', 'लक्ष्मी', 'কোজাগরী'],
    },
    shiv: {
      url: '/docs/shiv_puja_guide.html',
      title: 'শ্রীশ্রীশিব পূজাপদ্ধতি — সম্পূর্ণ গাইড',
      subtitle: 'মহাশিবরাত্রি ও নিত্য বিধি · ১২ ধাপ, পঞ্চামৃত অভিষেক, বিল্বপত্র, পঞ্চাক্ষর ও মহামৃত্যুঞ্জয় মন্ত্র',
      bg: 'bg-[#070a0f]',
      originalPdf: null,
      keywords: ['shiv', 'shiva', 'শিব', 'शिव', 'মহাদেব', 'শিবলিঙ্গ'],
    },
    ganesh: {
      url: '/docs/ganesh_puja_guide.html',
      title: 'শ্রীশ্রীগণেশ পূজাপদ্ধতি — সম্পূর্ণ গাইড',
      subtitle: 'বিঘ্নহর্তা গণপতি বিধি · ১০ ধাপ, ধ্যান, সিঁদুর-দূর্বা অর্পণ, মোদক ভোগ ও পুষ্পাঞ্জলি',
      bg: 'bg-[#0e0704]',
      originalPdf: null,
      keywords: ['ganesh', 'ganesha', 'ganapati', 'গণেশ', 'গণপতি', 'गणेश'],
    },
  };

  const GUIDE_ORDER = ['durga', 'kali', 'saraswati', 'lakshmi', 'shiv', 'ganesh'];
  const matchGuide = (text) => {
    if (!text) return null;
    for (const key of GUIDE_ORDER) {
      if (GUIDE_CATALOG[key].keywords.some((kw) => text.includes(kw))) {
        return key;
      }
    }
    return null;
  };

  const matchedKey = matchGuide(pujaText) || matchGuide(stepText);
  const matchedGuide = matchedKey ? GUIDE_CATALOG[matchedKey] : null;

  const hasCustomHtml = Boolean(fileUrl && fileUrl.toLowerCase().includes('.html'));
  const effectiveUrl = hasCustomHtml
    ? fileUrl
    : (matchedGuide ? matchedGuide.url : (fileUrl || null));

  const originalPdfUrl = (fileUrl && fileUrl.toLowerCase().endsWith('.pdf'))
    ? fileUrl
    : (matchedGuide?.originalPdf || null);

  const isHtmlGuide = Boolean(effectiveUrl && effectiveUrl.toLowerCase().includes('.html'));

  const postProgressToIframe = useCallback(() => {
    if (!isHtmlGuide || !iframeRef.current?.contentWindow || !progress) return;
    iframeRef.current.contentWindow.postMessage(
      { type: 'PUROHIT_PROGRESS_SYNC', payload: progress },
      window.location.origin
    );
  }, [isHtmlGuide, progress]);

  // Enable Mark Complete immediately when viewing an interactive HTML study guide
  useEffect(() => {
    if (isHtmlGuide) {
      onComplete?.();
    }
  }, [isHtmlGuide, effectiveUrl, step?.id]);

  // Push live module progress into the embedded guide whenever it changes
  useEffect(() => {
    postProgressToIframe();
  }, [postProgressToIframe]);

  // Listen for ready / reset / complete events coming from the embedded HTML guide
  useEffect(() => {
    if (!isHtmlGuide) return;
    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'PUROHIT_GUIDE_READY') {
        postProgressToIframe();
      } else if (msg.type === 'PUROHIT_PROGRESS_RESET') {
        onResetProgress?.();
      } else if (msg.type === 'PUROHIT_MARK_CURRENT_STEP') {
        onMarkCurrentStep?.();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isHtmlGuide, postProgressToIframe, onResetProgress, onMarkCurrentStep]);
  if (!effectiveUrl) {
    return (
      <div className="sacred-card p-12 text-center">
        <p className="text-amber-200/50 text-4xl mb-3">📄</p>
        <p className="text-amber-200/50">No study material available for this step.</p>
      </div>
    );
  }

  // 1. Handle HTML Guide Document (.html)
  const isHtml = effectiveUrl.toLowerCase().includes('.html');
  if (isHtml) {
    const urlLower = effectiveUrl.toLowerCase();
    const urlGuideKey = GUIDE_ORDER.find((k) => urlLower.includes(`${k}_puja_guide`));
    const activeGuide = matchedGuide || (urlGuideKey ? GUIDE_CATALOG[urlGuideKey] : null);

    const guideTitle = activeGuide
      ? (urlGuideKey === 'kali' && resource?.title ? resource.title : activeGuide.title)
      : (resource?.title || 'Interactive Study Guide');

    const guideSubtitle = activeGuide
      ? activeGuide.subtitle
      : 'Interactive Study Material';

    const iframeBg = activeGuide ? activeGuide.bg : 'bg-stone-950';

    return (
      <div className="sacred-card border border-amber-400/20 rounded-2xl overflow-hidden shadow-2xl animate-fade-in">
        {/* Header Bar */}
        <div className="p-3.5 bg-[#0f0906]/90 border-b border-amber-400/15 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl shrink-0">📜</span>
            <div className="min-w-0">
              <p className="text-amber-100 font-semibold text-sm truncate">
                {guideTitle}
              </p>
              <p className="text-amber-300/60 text-xs">{guideSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {originalPdfUrl && (
              <a
                href={originalPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800/80 hover:bg-stone-700/80 border border-amber-400/25 text-amber-200 text-xs font-medium transition-all shadow-sm"
              >
                <FileText size={13} /> মূল PDF খুলুন
              </a>
            )}
            <a
              href={effectiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold transition-all shadow-sm"
            >
              <ExternalLink size={13} /> সম্পূর্ণ গাইড নতুন ট্যাবে খুলুন ↗
            </a>
          </div>
        </div>

        {/* Embedded HTML Frame */}
        <div className={`w-full h-[85vh] ${iframeBg}`}>
          <iframe
            ref={iframeRef}
            src={effectiveUrl}
            title={guideTitle}
            onLoad={postProgressToIframe}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  // 2. Handle DOCX
  const isDocx = resource?.resourceType === 'DOCX'
    || effectiveUrl.toLowerCase().endsWith('.docx')
    || effectiveUrl.toLowerCase().endsWith('.doc');

  if (isDocx) {
    return (
      <div className="sacred-card border border-amber-400/15 rounded-2xl p-10 text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-blue-500/15 rounded-2xl flex items-center justify-center border border-blue-400/20">
          <span className="text-3xl">📄</span>
        </div>
        <div>
          <p className="text-amber-100 font-semibold text-lg">{resource?.title || 'Study Guide'}</p>
          <p className="text-amber-200/50 text-sm mt-1">Word Document (.docx)</p>
        </div>
        <p className="text-amber-200/60 text-sm max-w-sm">
          This study guide is available as a Word document. Click below to download and open it.
        </p>
        <a
          href={effectiveUrl}
          download
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 text-stone-950 font-semibold
                     hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
        >
          <Download size={16} />
          Download Study Guide
        </a>
      </div>
    );
  }

  // 3. Handle PDF
  return (
    <div className="bg-stone-900/60 border border-orange-500/15 rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-orange-500/10 bg-stone-800/40 flex-wrap">
        <button onClick={prevPage} disabled={pageNumber <= 1}
          className="p-1.5 rounded-lg bg-stone-700 text-orange-300 disabled:opacity-40 hover:bg-stone-600 transition-all">
          <ChevronLeft size={16} />
        </button>
        <span className="text-orange-200/70 text-xs">
          {pageNumber} / {numPages || '?'}
        </span>
        <button onClick={nextPage} disabled={pageNumber >= (numPages || 1)}
          className="p-1.5 rounded-lg bg-stone-700 text-orange-300 disabled:opacity-40 hover:bg-stone-600 transition-all">
          <ChevronRight size={16} />
        </button>

        <div className="flex items-center gap-1 ml-2">
          <button onClick={zoomOut} className="p-1.5 rounded-lg bg-stone-700 text-orange-300 hover:bg-stone-600">
            <ZoomOut size={14} />
          </button>
          <span className="text-orange-200/50 text-xs w-10 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={zoomIn} className="p-1.5 rounded-lg bg-stone-700 text-orange-300 hover:bg-stone-600">
            <ZoomIn size={14} />
          </button>
        </div>

        {resource?.isDownloadable && (
          <a href={effectiveUrl} download target="_blank" rel="noreferrer"
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                       bg-orange-500/15 text-orange-400 border border-orange-500/30
                       text-xs hover:bg-orange-500/25 transition-all">
            <Download size={12} /> Download
          </a>
        )}
      </div>

      {/* PDF content */}
      <div className="flex overflow-auto justify-center bg-stone-950/50 min-h-[500px] p-4"
        onClick={handlePageClick}>
        <Document
          file={effectiveUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-orange-500/30 border-t-orange-400 rounded-full animate-spin" />
            </div>
          }
          error={
            <div className="text-center py-20 text-orange-400/60">
              Failed to load PDF. Check the file URL.
            </div>
          }
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            renderTextLayer={true}
            renderAnnotationLayer={true}
            className="shadow-2xl"
          />
        </Document>
      </div>

      {/* Annotation input */}
      {showAnnotationInput && (
        <div className="p-4 border-t border-orange-500/10 animate-fade-in">
          <label className="text-orange-300/70 text-xs mb-2 block">Add annotation at this position:</label>
          <div className="flex gap-2">
            <input
              value={selectedAnnotation}
              onChange={(e) => setSelectedAnnotation(e.target.value)}
              placeholder="Your annotation note..."
              className="flex-1 bg-stone-800 border border-orange-500/20
                         text-orange-200 text-xs px-3 py-2 rounded-lg outline-none"
            />
            <button onClick={saveAnnotation}
              className="px-3 py-2 bg-orange-500/30 text-orange-300 text-xs rounded-lg hover:bg-orange-500/40">
              Save
            </button>
            <button onClick={() => setShowAnnotationInput(false)}
              className="px-3 py-2 text-orange-400/60 text-xs hover:text-orange-300">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}