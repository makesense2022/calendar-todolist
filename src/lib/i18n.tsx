'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { enUS, zhCN } from 'date-fns/locale';

type Language = 'zh' | 'en';
const key = 'portfolio-language';

const translations = {
  zh: {
    title: '日历待办事项',
    description: '简单高效的日历待办事项管理工具',
    switcher: '网站语言',
    monthPattern: 'yyyy年M月',
    dayPattern: 'yyyy年MM月dd日',
    pickerPattern: 'yyyy/MM/dd',
    weekdays: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    previousMonth: '上个月',
    nextMonth: '下个月',
    day: '日',
    week: '周',
    month: '月',
    tasks: '任务列表',
    noTasks: '没有任务，请创建新任务',
    today: '今天',
    upcoming: '即将到来',
    past: '历史任务',
    addTask: '点击添加',
    moreTasks: (count: number) => `+${count} 更多`,
    unscheduled: '未安排时间的任务',
    markDone: '标记完成',
    markPending: '标记为未完成',
    editTask: '编辑任务',
    newTask: '新建任务',
    close: '关闭',
    taskTitle: '标题',
    enterTitle: '请输入任务标题',
    date: '日期',
    time: '时间',
    priority: '优先级',
    low: '低',
    medium: '中',
    high: '高',
    repeat: '重复',
    noRepeat: '不重复',
    daily: '每天',
    weekly: '每周',
    monthly: '每月',
    notes: '备注',
    addNotes: '添加备注…',
    delete: '删除',
    cancel: '取消',
    save: '保存',
    create: '创建',
  },
  en: {
    title: 'Calendar & Tasks',
    description: 'Plan your days and keep track of tasks in one calendar.',
    switcher: 'Website language',
    monthPattern: 'MMMM yyyy',
    dayPattern: 'MMM d, yyyy',
    pickerPattern: 'MMM d, yyyy',
    weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    day: 'Day',
    week: 'Week',
    month: 'Month',
    tasks: 'Tasks',
    noTasks: 'No tasks yet. Add one to get started.',
    today: 'Today',
    upcoming: 'Upcoming',
    past: 'Past tasks',
    addTask: 'Add task',
    moreTasks: (count: number) => `+${count} more`,
    unscheduled: 'Tasks without a scheduled time',
    markDone: 'Mark complete',
    markPending: 'Mark incomplete',
    editTask: 'Edit task',
    newTask: 'New task',
    close: 'Close',
    taskTitle: 'Title',
    enterTitle: 'Enter a task title',
    date: 'Date',
    time: 'Time',
    priority: 'Priority',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    repeat: 'Repeat',
    noRepeat: 'Does not repeat',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    notes: 'Notes',
    addNotes: 'Add notes…',
    delete: 'Delete',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Create',
  },
};

type LanguageState = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageState>({ language: 'zh', setLanguage: () => {} });

function supported(value?: string | null): Language | undefined {
  const code = value?.trim().toLowerCase().split(/[-_]/)[0];
  return code === 'en' || code === 'zh' ? code : undefined;
}

function resolveLanguage(): Language {
  const params = new URL(location.href).searchParams;
  const explicit = supported(params.get('lang')) ?? supported(params.get('locale'));
  if (explicit) return explicit;
  try {
    const remembered = supported(document.cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(key + '='))?.slice(key.length + 1));
    if (remembered) return remembered;
  } catch {}
  try {
    const remembered = supported(localStorage.getItem(key));
    if (remembered) return remembered;
  } catch {}

  return (navigator.languages?.length ? navigator.languages : [navigator.language]).map(supported).find(Boolean) ?? 'zh';
}

export function CalendarLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setCurrentLanguage] = useState<Language>('zh');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const update = () => setCurrentLanguage(resolveLanguage());
    update();
    setReady(true);
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
    document.title = translations[language].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', translations[language].description);
  }, [language, ready]);

  function setLanguage(next: Language) {
    setCurrentLanguage(next);
    try {
      localStorage.setItem(key, next);
    } catch {}
    try {
      document.cookie = `${key}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    url.searchParams.delete('locale');
    history.replaceState(history.state, '', url);
  }

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useCalendarLanguage() {
  const state = useContext(LanguageContext);
  return { ...state, strings: translations[state.language], dateLocale: state.language === 'en' ? enUS : zhCN };
}

export function CalendarLanguageSwitch() {
  const { language, setLanguage, strings } = useCalendarLanguage();
  return (
    <div role="group" aria-label={strings.switcher} className="flex gap-1 rounded-md border border-slate-300 bg-white p-1 text-sm">
      {(['zh', 'en'] as const).map((code) => (
        <button
          key={code}
          type="button"
          lang={code === 'zh' ? 'zh-CN' : 'en'}
          aria-pressed={language === code}
          onClick={() => setLanguage(code)}
          className={`min-h-9 rounded px-3 py-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 ${language === code ? 'bg-blue-700 font-medium text-white' : 'text-slate-700 hover:bg-blue-50'}`}
        >
          {code === 'zh' ? '中文' : 'English'}
        </button>
      ))}
    </div>
  );
}
