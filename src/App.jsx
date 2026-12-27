import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase.js';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  FilePlus2,
  FileText,
  Globe,
  LayoutDashboard,
  Link2,
  LogOut,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';

const CURRENCIES = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  CAD: { symbol: 'CA$', rate: 1.38 },
  MAD: { symbol: 'MAD ', rate: 9.9 },
};

const COPY = {
  en: {
    tagline: 'Everything. Invoiced.',
    heroTitle: 'A refined financial workspace for modern independent work.',
    heroSub:
      'Create multi-currency invoices, convert quotes, track manual payments, share client links, and export clean PDFs in English or French.',
    getStarted: 'Open Workspace',
    signIn: 'Sign In',
    register: 'Create Account',
    logout: 'Sign Out',
    dashboard: 'Dashboard',
    invoices: 'Invoice Studio',
    clients: 'Clients',
    quotes: 'Quotes',
    recurring: 'Recurring',
    insights: 'Insights',
    portal: 'Client Portal',
    pricing: 'Plans',
    totalRevenue: 'Total Revenue',
    paidInvoices: 'Paid',
    pendingInvoices: 'Pending',
    overdueInvoices: 'Overdue',
    totalClients: 'Clients',
    newInvoice: 'New Invoice',
    exportPdf: 'Print / Save PDF',
    exportCsv: 'Export CSV',
    recordPayment: 'Record Payment',
    convertToInvoice: 'Convert to Invoice',
    shareLink: 'Client Portal Link',
    subtotal: 'Subtotal',
    discount: 'Discount',
    tax: 'Tax',
    total: 'Total',
    addItem: 'Add Line Item',
    saveInvoice: 'Save Invoice',
    duplicate: 'Duplicate',
    deleteDraft: 'Delete Draft',
    noData: 'No records match the selected filter.',
  },
  fr: {
    tagline: 'Tout. Facturé.',
    heroTitle: 'Un espace financier élégant pour freelances et PME.',
    heroSub:
      'Créez des factures multi-devises, convertissez vos devis, suivez les paiements, partagez un portail client et exportez en PDF.',
    getStarted: 'Ouvrir l’espace',
    signIn: 'Connexion',
    register: 'Créer un compte',
    logout: 'Déconnexion',
    dashboard: 'Tableau de bord',
    invoices: 'Studio Factures',
    clients: 'Clients',
    quotes: 'Devis',
    recurring: 'Récurrence',
    insights: 'Analyses',
    portal: 'Portail Client',
    pricing: 'Offres',
    totalRevenue: 'Revenu total',
    paidInvoices: 'Payées',
    pendingInvoices: 'En attente',
    overdueInvoices: 'En retard',
    totalClients: 'Clients',
    newInvoice: 'Nouvelle facture',
    exportPdf: 'Imprimer / PDF',
    exportCsv: 'Exporter CSV',
    recordPayment: 'Enregistrer paiement',
    convertToInvoice: 'Convertir en facture',
    shareLink: 'Lien portail client',
    subtotal: 'Sous-total',
    discount: 'Remise',
    tax: 'Taxe',
    total: 'Total',
    addItem: 'Ajouter une ligne',
    saveInvoice: 'Enregistrer',
    duplicate: 'Dupliquer',
    deleteDraft: 'Supprimer brouillon',
    noData: 'Aucun élément ne correspond au filtre.',
  },
};

const INITIAL_CLIENTS = [
  {
    id: 'cli-1',
    name: 'Amine Benali',
    company: 'Atlas Digital Studio',
    email: 'billing@atlasdigital.example',
    address: '42 Bd d’Anfa, Casablanca, Morocco',
  },
  {
    id: 'cli-2',
    name: 'Claire Moreau',
    company: 'Atelier Nord',
    email: 'compta@ateliernord.example',
    address: '18 Rue de Rivoli, Paris, France',
  },
];

const INITIAL_INVOICES = [
  {
    id: 'INV-2026-001',
    clientId: 'cli-1',
    currency: 'MAD',
    issueDate: '2026-12-01',
    dueDate: '2026-12-15',
    status: 'paid',
    template: 'navy',
    accent: '#2563EB',
    discountPct: 5,
    taxPct: 20,
    notes: 'Thank you for your business. Bank transfer reference: INV-2026-001.',
    paymentMethod: 'Bank Transfer',
    paidDate: '2026-12-10',
    shareToken: 'tok-inv-001-atlas',
    items: [
      { id: 'i1', description: 'Web Architecture & UI Audit', qty: 1, price: 8500 },
      { id: 'i2', description: 'Design System Documentation', qty: 2, price: 1500 },
    ],
  },
  {
    id: 'INV-2026-002',
    clientId: 'cli-2',
    currency: 'EUR',
    issueDate: '2026-12-12',
    dueDate: '2026-12-22',
    status: 'overdue',
    template: 'electric',
    accent: '#2563EB',
    discountPct: 0,
    taxPct: 20,
    notes: 'Net 10 days. Please include invoice number in transfer.',
    paymentMethod: '',
    paidDate: '',
    shareToken: 'tok-inv-002-nord',
    items: [
      { id: 'i3', description: 'Frontend Sprint Consulting', qty: 6, price: 450 },
    ],
  },
];

const INITIAL_QUOTES = [
  {
    id: 'QTE-2026-014',
    clientId: 'cli-1',
    currency: 'USD',
    status: 'accepted',
    items: [
      { id: 'q1', description: 'Client Portal Integration', qty: 1, price: 2400 },
    ],
  },
];

const INITIAL_RECURRING = [
  {
    id: 'REC-01',
    clientId: 'cli-2',
    currency: 'EUR',
    frequency: 'monthly',
    startDate: '2026-12-01',
    endDate: '2027-12-01',
    amount: 1200,
    active: true,
  },
];

function computeTotals(invoice) {
  const subtotal = invoice.items.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0),
    0
  );
  const discount = subtotal * (Number(invoice.discountPct || 0) / 100);
  const taxable = Math.max(0, subtotal - discount);
  const tax = taxable * (Number(invoice.taxPct || 0) / 100);
  const total = taxable + tax;
  return { subtotal, discount, tax, total };
}

function formatMoney(amount, currency = 'USD', locale = 'en') {
  const info = CURRENCIES[currency] || CURRENCIES.USD;
  const formatted = new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
  return `${info.symbol}${formatted}`;
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  useEffect(() => {
  let mounted = true;

  supabase.auth.getSession().then(({ data: { session }, error }) => {
    if (!mounted) return;

    if (error) {
      console.error('Session check failed:', error.message);
      setUser(null);
      return;
    }

    if (session?.user) {
      setUser({
        email: session.user.email,
        name: session.user.email.split('@')[0],
        verified: true,
      });
    } else {
      setUser(null);
    }
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      setUser({
        email: session.user.email,
        name: session.user.email.split('@')[0],
        verified: true,
      });
    } else {
      setUser(null);
    }
  });

  return () => {
    mounted = false;
    subscription.unsubscribe();
  };
}, []);
  useEffect(() => {
  if (!user) {
    console.log('User loading:', user);
    setClients([]);
    setInvoices([]);
    return;
  }

  let cancelled = false;

  const loadWorkspace = async () => {
    const { data: clientRows, error: clientsError } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (clientsError) {
      notify(clientsError.message);
      return;
    }

    const { data: invoiceRows, error: invoicesError } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (invoicesError) {
      notify(invoicesError.message);
      return;
    }

    const { data: quoteRows, error: quotesError } = await supabase
  .from('quotes')
  .select('*')
  .order('created_at', { ascending: false });

if (quotesError) {
  notify(quotesError.message);
  return;
}
    if (cancelled) return;

    setClients(clientRows.map((row) => ({
      id: row.id,
      name: row.name,
      company: row.company || '',
      email: row.email || '',
      address: row.address || '',
    })));

    setInvoices(invoiceRows.map((row) => ({
      id: row.invoice_number,
      dbId: row.id,
      clientId: row.client_id,
      currency: row.currency,
      issueDate: row.issue_date,
      dueDate: row.due_date,
      status: row.status,
      template: row.template,
      accent: row.accent,
      discountPct: Number(row.discount_pct || 0),
      taxPct: Number(row.tax_pct || 0),
      notes: row.notes || '',
      paymentMethod: row.payment_method || '',
      paidDate: row.paid_date || '',
      shareToken: row.share_token || '',
      items: row.items || [],
    })));
        setQuotes(quoteRows.map((row) => ({
      id: row.quote_number,
      dbId: row.id,
      clientId: row.client_id,
      currency: row.currency,
      issueDate: row.issue_date,
      expiryDate: row.expiry_date,
      status: row.status,
      template: row.template,
      accent: row.accent,
      discountPct: Number(row.discount_pct || 0),
      taxPct: Number(row.tax_pct || 0),
      notes: row.notes || '',
      items: row.items || [],
    })));
  };

  loadWorkspace();

  return () => {
    cancelled = true;
  };
}, [user]);
  const [emailInput, setEmailInput] = useState('founder@invoiceflow.app');
  const [passwordInput, setPasswordInput] = useState('');
  const [plan, setPlan] = useState('FREE');

  const [tab, setTab] = useState('dashboard');
  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [recurring, setRecurring] = useState(INITIAL_RECURRING);

  const [statusFilter, setStatusFilter] = useState('all');
  const [brandLogo, setBrandLogo] = useState('');
  const [toast, setToast] = useState('');

  // Active Invoice Studio state
  const [draft, setDraft] = useState({
    id: 'INV-2026-003',
    clientId: INITIAL_CLIENTS[0].id,
    currency: 'USD',
    issueDate: '2026-12-26',
    dueDate: '2027-01-10',
    status: 'draft',
    template: 'navy',
    accent: '#2563EB',
    discountPct: 0,
    taxPct: 10,
    notes: 'Payment due within 15 days.',
    paymentMethod: '',
    paidDate: '',
    shareToken: `tok-${Math.random().toString(36).slice(2, 9)}`,
    items: [{ id: 'item-init', description: 'Product Design Advisory', qty: 2, price: 600 }],
  });

  // Client modal/form state
  const [newClient, setNewClient] = useState({
    name: '',
    company: '',
    email: '',
    address: '',
  });

  // Payment modal state
  const [paymentModalInvoiceId, setPaymentModalInvoiceId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentDate, setPaymentDate] = useState('2026-12-26');

  // Portal viewer state
  const [portalToken, setPortalToken] = useState(INITIAL_INVOICES[0].shareToken);

  const t = COPY[lang];

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  
const handleAuthSubmit = async (e) => {
  e.preventDefault();

  if (!emailInput.trim() || !emailInput.includes('@')) {
    notify(lang === 'fr' ? 'Adresse e-mail invalide.' : 'Please enter a valid email.');
    return;
  }

  if (!passwordInput || passwordInput.length < 6) {
    notify(lang === 'fr' ? 'Mot de passe: 6 caractères minimum.' : 'Password must be at least 6 characters.');
    return;
  }

  const { data, error } =
    authMode === 'register'
      ? await supabase.auth.signUp({
          email: emailInput.trim(),
          password: passwordInput,
        })
      : await supabase.auth.signInWithPassword({
          email: emailInput.trim(),
          password: passwordInput,
        });

  if (error) {
    notify(error.message);
    return;
  }

  if (authMode === 'register' && !data.session) {
    notify(
      lang === 'fr'
        ? 'Compte créé. Vérifiez votre e-mail pour confirmer votre adresse.'
        : 'Account created. Check your email to confirm your address.'
    );
    return;
  }

  setUser({
    email: data.user.email,
    name: data.user.email.split('@')[0],
    verified: true,
  });

  setTab('dashboard');

  notify(
    authMode === 'register'
      ? (lang === 'fr' ? 'Compte créé.' : 'Account created.')
      : (lang === 'fr' ? 'Connexion réussie.' : 'Signed in successfully.')
  );
};

  const stats = useMemo(() => {
    const normalizeToUsd = (amount, currency) => {
      const rate = CURRENCIES[currency]?.rate || 1;
      return amount / rate;
    };

    let totalRevenueUsd = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;

    invoices.forEach((inv) => {
      const { total } = computeTotals(inv);
      if (inv.status === 'paid') {
        paidCount += 1;
        totalRevenueUsd += normalizeToUsd(total, inv.currency);
      } else if (inv.status === 'overdue') {
        overdueCount += 1;
      } else {
        pendingCount += 1;
      }
    });

    return {
      totalRevenueUsd,
      paidCount,
      pendingCount,
      overdueCount,
      totalClients: clients.length,
    };
  }, [invoices, clients]);

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'all') return invoices;
    return invoices.filter((inv) => inv.status === statusFilter);
  }, [invoices, statusFilter]);

  const monthlyInvoicesThisMonth = useMemo(() => {
    return invoices.filter((inv) => inv.issueDate?.startsWith('2026-12')).length;
  }, [invoices]);

  
const saveDraftInvoice = async () => {
  if (!draft.items.length || draft.items.some((i) => !i.description.trim())) {
    notify(lang === 'fr' ? 'Ajoutez une description à chaque ligne.' : 'Add a description to each line item.');
    return;
  }

  const existingInvoice = invoices.find((i) => i.id === draft.id);

  if (!existingInvoice && plan === 'FREE' && monthlyInvoicesThisMonth >= 3) {
    notify(
      lang === 'fr'
        ? 'Limite du plan FREE atteinte (3 factures/mois). Passez à PRO.'
        : 'FREE plan limit reached (3 invoices/month). Upgrade to PRO.'
    );
    setTab('pricing');
    return;
  }

  const selectedClient = clients.find((c) => c.id === draft.clientId) || clients[0];

  if (!selectedClient) {
    notify(lang === 'fr' ? 'Ajoutez un client avant de créer une facture.' : 'Add a client before creating an invoice.');
    setTab('clients');
    return;
  }

  const { data: { user: currentUser } } = await supabase.auth.getUser();

  if (!currentUser) {
    notify('Please sign in again.');
    return;
  }

  const payload = {
    user_id: currentUser.id,
    client_id: selectedClient.id,
    invoice_number: draft.id,
    status: draft.status === 'draft' ? 'pending' : draft.status,
    issue_date: draft.issueDate || null,
    due_date: draft.dueDate || null,
    total: computeTotals(draft).total,
    currency: draft.currency,
    items: draft.items,
    template: draft.template,
    accent: draft.accent,
    discount_pct: draft.discountPct,
    tax_pct: draft.taxPct,
    notes: draft.notes,
    payment_method: draft.paymentMethod,
    paid_date: draft.paidDate || null,
    share_token: draft.shareToken,
  };

  let result;

  if (existingInvoice?.dbId) {
    result = await supabase
      .from('invoices')
      .update(payload)
      .eq('id', existingInvoice.dbId)
      .select()
      .single();
  } else {
    result = await supabase
      .from('invoices')
      .insert(payload)
      .select()
      .single();
  }

  if (result.error) {
    notify(result.error.message);
    return;
  }

  const row = result.data;

  const savedInvoice = {
    ...draft,
    id: row.invoice_number,
    dbId: row.id,
    clientId: row.client_id,
    status: row.status,
  };

  setInvoices((prev) =>
    existingInvoice
      ? prev.map((i) => i.id === draft.id ? savedInvoice : i)
      : [savedInvoice, ...prev]
  );

  setDraft(savedInvoice);
  setPortalToken(draft.shareToken);

  notify(lang === 'fr' ? 'Facture enregistrée.' : 'Invoice saved.');
};


  const duplicateInvoice = (inv) => {
    const nextNum = `INV-2026-${String(invoices.length + 10).padStart(3, '0')}`;
    const copy = {
      ...inv,
      id: nextNum,
      status: 'draft',
      paymentMethod: '',
      paidDate: '',
      shareToken: `tok-${Math.random().toString(36).slice(2, 9)}`,
      items: inv.items.map((item, idx) => ({ ...item, id: `${nextNum}-${idx}` })),
    };
    setDraft(copy);
    setTab('invoices');
    notify(lang === 'fr' ? `Copie créée : ${nextNum}` : `Duplicated as ${nextNum}`);
  };

  
const deleteDraftInvoice = async (id) => {
  const invoice = invoices.find(
    (i) => i.id === id && i.status === 'draft'
  );

  if (!invoice) return;

  if (!invoice.dbId) {
    notify('Invoice not found in database.');
    return;
  }

  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', invoice.dbId);

  if (error) {
    notify(error.message);
    return;
  }

  setInvoices((prev) => prev.filter((i) => i.id !== id));

  notify(lang === 'fr' ? 'Brouillon supprimé.' : 'Draft deleted.');
};


  const handleAddClient = async (e) => {
  e.preventDefault();

  if (!newClient.name.trim() || !newClient.email.trim()) {
    notify(lang === 'fr' ? 'Nom et e-mail requis.' : 'Client name and email are required.');
    return;
  }

  const { data: { user: currentUser } } = await supabase.auth.getUser();

  if (!currentUser) {
    notify('Please sign in again.');
    return;
  }

  const { data, error } = await supabase
    .from('clients')
    .insert({
      user_id: currentUser.id,
      name: newClient.name.trim(),
      company: newClient.company.trim(),
      email: newClient.email.trim(),
      address: newClient.address.trim(),
    })
    .select()
    .single();

  if (error) {
    notify(error.message);
    return;
  }

  const created = {
    id: data.id,
    name: data.name,
    company: data.company || '',
    email: data.email,
    address: data.address || '',
  };

  setClients((prev) => [created, ...prev]);
  setDraft((prev) => ({ ...prev, clientId: created.id }));
  setNewClient({ name: '', company: '', email: '', address: '' });

  notify(lang === 'fr' ? 'Client ajouté.' : 'Client added.');
};

  
const confirmManualPayment = async (e) => {
  e.preventDefault();

  const invoice = invoices.find(
    (inv) => inv.id === paymentModalInvoiceId
  );

  if (!invoice?.dbId) {
    notify('Invoice not found in database.');
    return;
  }

  const { data, error } = await supabase
    .from('invoices')
    .update({
      status: 'paid',
      payment_method: paymentMethod,
      paid_date: paymentDate || null,
    })
    .eq('id', invoice.dbId)
    .select()
    .single();

  if (error) {
    notify(error.message);
    return;
  }

  setInvoices((prev) =>
    prev.map((inv) =>
      inv.id === paymentModalInvoiceId
        ? {
            ...inv,
            status: data.status,
            paymentMethod: data.payment_method,
            paidDate: data.paid_date || '',
          }
        : inv
    )
  );

  setPaymentModalInvoiceId(null);
  notify(lang === 'fr' ? 'Paiement manuel enregistré.' : 'Manual payment recorded.');
};

const saveQuoteToDatabase = async (quote) => {
  const { data: { user: currentUser } } = await supabase.auth.getUser();

  if (!currentUser) {
    notify('Please sign in again.');
    return;
  }

  const selectedClient = clients.find(
    (c) => c.id === quote.clientId
  );

  if (!selectedClient) {
    notify('Please select a valid client.');
    return;
  }

  const payload = {
    user_id: currentUser.id,
    quote_number: quote.id,
    client_id: selectedClient.id,
    status: quote.status || 'draft',
    issue_date: quote.issueDate || null,
    expiry_date: quote.expiryDate || null,
    total: computeTotals(quote).total,
    currency: quote.currency,
    items: quote.items,
    template: quote.template,
    accent: quote.accent,
    discount_pct: quote.discountPct || 0,
    tax_pct: quote.taxPct || 0,
    notes: quote.notes || '',
  };

  const { data, error } = await supabase
    .from('quotes')
    .insert(payload)
    .select()
    .single();

  if (error) {
    notify(error.message);
    return;
  }

  const savedQuote = {
    ...quote,
    id: data.quote_number,
    dbId: data.id,
    clientId: data.client_id,
    status: data.status,
  };

  setQuotes((prev) => [savedQuote, ...prev]);

  notify('Quote saved successfully.');
};


  
const convertQuoteToInvoice = async (quote) => {
  if (!quote.dbId) {
    notify('Quote not found in database.');
    return;
  }

  const { data: { user: currentUser } } = await supabase.auth.getUser();

  if (!currentUser) {
    notify('Please sign in again.');
    return;
  }

  const newId = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

  const today = new Date().toISOString().slice(0, 10);
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);

  const converted = {
    id: newId,
    clientId: quote.clientId,
    currency: quote.currency,
    issueDate: today,
    dueDate: dueDate.toISOString().slice(0, 10),
    status: 'pending',
    template: quote.template || 'navy',
    accent: quote.accent || '#2563EB',
    discountPct: quote.discountPct || 0,
    taxPct: quote.taxPct || 0,
    notes: `Converted from quote ${quote.id}`,
    paymentMethod: '',
    paidDate: '',
    shareToken: `tok-${Math.random().toString(36).slice(2, 9)}`,
    items: quote.items.map((item, idx) => ({
      ...item,
      id: `${newId}-${idx}`,
    })),
  };

  const payload = {
    user_id: currentUser.id,
    client_id: converted.clientId,
    invoice_number: converted.id,
    status: converted.status,
    issue_date: converted.issueDate,
    due_date: converted.dueDate,
    total: computeTotals(converted).total,
    currency: converted.currency,
    items: converted.items,
    template: converted.template,
    accent: converted.accent,
    discount_pct: converted.discountPct,
    tax_pct: converted.taxPct,
    notes: converted.notes,
    payment_method: '',
    paid_date: null,
    share_token: converted.shareToken,
  };

  const { data: invoiceRow, error: invoiceError } = await supabase
    .from('invoices')
    .insert(payload)
    .select()
    .single();

  if (invoiceError) {
    notify(invoiceError.message);
    return;
  }

  const { data: quoteRow, error: quoteError } = await supabase
    .from('quotes')
    .update({ status: 'invoiced' })
    .eq('id', quote.dbId)
    .select()
    .single();

  if (quoteError) {
    notify(`Invoice saved, but quote update failed: ${quoteError.message}`);
    return;
  }

  const savedInvoice = {
    ...converted,
    dbId: invoiceRow.id,
  };

  setInvoices((prev) => [savedInvoice, ...prev]);

  setQuotes((prev) =>
    prev.map((q) =>
      q.dbId === quoteRow.id
        ? { ...q, status: quoteRow.status }
        : q
    )
  );

  setDraft(savedInvoice);
  setTab('invoices');

  notify(
    lang === 'fr'
      ? `Devis converti en ${newId}`
      : `Converted quote to ${newId}`
  );
};


  const exportCsvReport = () => {
    const rows = [
      ['Invoice ID', 'Client', 'Currency', 'Status', 'Subtotal', 'Tax', 'Total', 'Paid Date'],
      ...invoices.map((inv) => {
        const client = clients.find((c) => c.id === inv.clientId);
        const { subtotal, tax, total } = computeTotals(inv);
        return [
          inv.id,
          client?.company || client?.name || '',
          inv.currency,
          inv.status,
          subtotal.toFixed(2),
          tax.toFixed(2),
          total.toFixed(2),
          inv.paidDate || '',
        ];
      }),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invoiceflow-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify(lang === 'fr' ? 'Rapport CSV téléchargé.' : 'CSV report downloaded.');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify(lang === 'fr' ? 'Image uniquement.' : 'Please upload an image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setBrandLogo(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const draftClient = clients.find((c) => c.id === draft.clientId) || clients[0];
  const draftTotals = computeTotals(draft);
  const portalInvoice =
    invoices.find((inv) => inv.shareToken === portalToken) || invoices[0];
  const portalClient =
    clients.find((c) => c.id === portalInvoice?.clientId) || clients[0];

  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'invoices', label: t.invoices, icon: FileText },
    { id: 'clients', label: t.clients, icon: Users },
    { id: 'quotes', label: t.quotes, icon: FilePlus2 },
    { id: 'recurring', label: t.recurring, icon: RefreshCw },
    { id: 'insights', label: t.insights, icon: BarChart3 },
    { id: 'portal', label: t.portal, icon: Link2 },
    { id: 'pricing', label: t.pricing, icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 lg:pb-8">
      {toast && (
        <div className="fixed bottom-24 lg:bottom-6 right-4 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg border border-slate-700">
          {toast}
        </div>
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={() => setTab('dashboard')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white font-bold">
              IF
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900">
                InvoiceFlow
              </div>
              <div className="text-xs text-slate-500">{t.tagline}</div>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
              {plan}
            </span>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'fr' : 'en'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-blue-600" />
              {lang.toUpperCase()}
            </button>

            {user ? (
              <button
                type="button"
                onClick={async () => {
  await supabase.auth.signOut();
  setUser(null);
}}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.logout}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                {t.getStarted}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Landing & Auth Gate */}
      {!user ? (
        <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-12 lg:items-center">
          <section className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
              <ShieldCheck className="h-4 w-4" />
              USD · EUR · GBP · CAD · MAD · EN / FR
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl">{t.heroSub}</p>

            <div className="grid gap-3 sm:grid-cols-3 pt-2">
              {[
                ['Smart Studio', '3 templates, live preview & PDF export'],
                ['Client Portal', 'Tokenized share links & manual payments'],
                ['Quotes & Recurring', 'Convert quotes & schedule renewals'],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="text-sm font-semibold text-slate-900">{title}</div>
                  <div className="mt-1 text-xs text-slate-500">{desc}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
                  authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.signIn}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
                  authMode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.register}
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {authMode === 'login' ? t.signIn : t.register}
              </button>
            </form>
          </section>
        </main>
      ) : (
        <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <nav className="sticky top-20 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Workspace */}
          <main className="min-w-0 flex-1 space-y-6">
            {tab === 'dashboard' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">{t.dashboard}</h1>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('invoices')}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4" />
                      {t.newInvoice}
                    </button>
                    <button
                      type="button"
                      onClick={exportCsvReport}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-4 w-4" />
                      {t.exportCsv}
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                  {[
                    [t.totalRevenue, formatMoney(stats.totalRevenueUsd, 'USD', lang)],
                    [t.paidInvoices, stats.paidCount],
                    [t.pendingInvoices, stats.pendingCount],
                    [t.overdueInvoices, stats.overdueCount],
                    [t.totalClients, stats.totalClients],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="text-xs font-medium text-slate-500">{label}</div>
                      <div className="mt-1 text-2xl font-bold text-slate-900">{val}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">{t.invoices}</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {['all', 'paid', 'pending', 'overdue', 'draft'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize ${
                            statusFilter === st
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredInvoices.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500">{t.noData}</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500">
                            <th className="py-2.5 pr-4">ID</th>
                            <th className="py-2.5 pr-4">{t.clients}</th>
                            <th className="py-2.5 pr-4">Status</th>
                            <th className="py-2.5 pr-4">{t.total}</th>
                            <th className="py-2.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredInvoices.map((inv) => {
                            const client = clients.find((c) => c.id === inv.clientId);
                            const { total } = computeTotals(inv);
                            return (
                              <tr key={inv.id}>
                                <td className="py-3 pr-4 font-semibold text-slate-900">
                                  {inv.id}
                                </td>
                                <td className="py-3 pr-4 text-slate-600">
                                  {client?.company || client?.name}
                                </td>
                                <td className="py-3 pr-4">
                                  <span
                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                      inv.status === 'paid'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : inv.status === 'overdue'
                                          ? 'bg-rose-50 text-rose-700'
                                          : 'bg-amber-50 text-amber-700'
                                    }`}
                                  >
                                    {inv.status}
                                  </span>
                                </td>
                                <td className="py-3 pr-4 font-semibold text-slate-900">
                                  {formatMoney(total, inv.currency, lang)}
                                </td>
                                <td className="py-3 text-right">
                                  <div className="inline-flex flex-wrap justify-end gap-1.5">
                                    {inv.status !== 'paid' && (
                                      <button
                                        type="button"
                                        onClick={() => setPaymentModalInvoiceId(inv.id)}
                                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                                      >
                                        {t.recordPayment}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setDraft(inv);
                                        setTab('invoices');
                                      }}
                                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => duplicateInvoice(inv)}
                                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                                      title={t.duplicate}
                                    >
                                      <Copy className="h-3.5 w-3.5" />
                                    </button>
                                    {inv.status === 'draft' && (
                                      <button
                                        type="button"
                                        onClick={() => deleteDraftInvoice(inv.id)}
                                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                                        title={t.deleteDraft}
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'invoices' && (
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-xl font-bold text-slate-900">{t.invoices}</h1>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={saveDraftInvoice}
                        className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        {t.saveInvoice}
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        {t.exportPdf}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Client
                      </label>
                      <select
                        value={draft.clientId}
                        onChange={(e) => setDraft({ ...draft, clientId: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      >
                        {clients.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.company} — {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Currency
                      </label>
                      <select
                        value={draft.currency}
                        onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      >
                        {Object.keys(CURRENCIES).map((cur) => (
                          <option key={cur} value={cur}>
                            {cur}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Template
                      </label>
                      <select
                        value={draft.template}
                        onChange={(e) => setDraft({ ...draft, template: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="navy">Executive Navy</option>
                        <option value="electric">Minimal Electric</option>
                        <option value="classic">Classic Editorial</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Brand Logo
                      </label>
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
                        <Upload className="h-4 w-4" />
                        Upload Logo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Items</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            items: [
                              ...draft.items,
                              { id: `item-${Date.now()}`, description: '', qty: 1, price: 0 },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        + {t.addItem}
                      </button>
                    </div>
                    {draft.items.map((item, idx) => (
                      <div key={item.id} className="grid grid-cols-12 gap-2">
                        <input
                          value={item.description}
                          onChange={(e) => {
                            const items = [...draft.items];
                            items[idx] = { ...item, description: e.target.value };
                            setDraft({ ...draft, items });
                          }}
                          placeholder="Service description"
                          className="col-span-6 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => {
                            const items = [...draft.items];
                            items[idx] = { ...item, qty: Number(e.target.value) };
                            setDraft({ ...draft, items });
                          }}
                          className="col-span-2 rounded-xl border border-slate-300 px-2 py-2 text-xs"
                        />
                        <input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={(e) => {
                            const items = [...draft.items];
                            items[idx] = { ...item, price: Number(e.target.value) };
                            setDraft({ ...draft, items });
                          }}
                          className="col-span-4 rounded-xl border border-slate-300 px-2 py-2 text-xs"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t.discount} (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={draft.discountPct}
                        onChange={(e) =>
                          setDraft({ ...draft, discountPct: Number(e.target.value) })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t.tax} (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={draft.taxPct}
                        onChange={(e) => setDraft({ ...draft, taxPct: Number(e.target.value) })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Invoice Preview */}
                <div
                  id="invoiceflow-print-area"
                  className="xl:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div
                    className={`flex items-start justify-between border-b pb-4 ${
                      draft.template === 'navy'
                        ? 'border-slate-900'
                        : draft.template === 'electric'
                          ? 'border-blue-600'
                          : 'border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {brandLogo ? (
                        <img
                          src={brandLogo}
                          alt="Brand logo"
                          className="h-10 w-10 rounded-lg object-contain"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                          IF
                        </div>
                      )}
                      <div>
                        <div className="text-lg font-bold text-slate-900">{draft.id}</div>
                        <div className="text-xs text-slate-500">
                          {draft.issueDate} → {draft.dueDate}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-700">
                      {draft.status}
                    </span>
                  </div>

                  <div className="mt-4 text-xs text-slate-600">
                    <div className="font-semibold text-slate-900">{draftClient?.company}</div>
                    <div>{draftClient?.name}</div>
                    <div>{draftClient?.address}</div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
                    {draft.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.description || 'Item'} × {item.qty}
                        </span>
                        <span className="font-medium">
                          {formatMoney(item.qty * item.price, draft.currency, lang)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 space-y-1.5 border-t border-slate-200 pt-4 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>{t.subtotal}</span>
                      <span>{formatMoney(draftTotals.subtotal, draft.currency, lang)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>{t.discount}</span>
                      <span>-{formatMoney(draftTotals.discount, draft.currency, lang)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>{t.tax}</span>
                      <span>{formatMoney(draftTotals.tax, draft.currency, lang)}</span>
                    </div>
                    <div className="flex justify-between pt-2 text-base font-bold text-slate-900">
                      <span>{t.total}</span>
                      <span>{formatMoney(draftTotals.total, draft.currency, lang)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'clients' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleAddClient}
                  className="lg:col-span-5 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h1 className="text-lg font-bold text-slate-900">{t.clients}</h1>
                  <input
                    placeholder="Contact Name"
                    value={newClient.name}
                    onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Business Name"
                    value={newClient.company}
                    onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Billing Address"
                    value={newClient.address}
                    onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    + {t.clients}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {clients.map((c) => {
                    const clientInvoices = invoices.filter((i) => i.clientId === c.id);
                    return (
                      <div
                        key={c.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-slate-900">{c.company || c.name}</div>
                            <div className="text-xs text-slate-500">
                              {c.name} · {c.email}
                            </div>
                          </div>
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {clientInvoices.length} invoices
                          </span>
                        </div>
                        <div className="mt-2 text-xs text-slate-500">{c.address}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'quotes' && (
              <div className="space-y-4">
                
<div className="flex flex-wrap items-center justify-between gap-3">
  <h1 className="text-2xl font-bold text-slate-900">{t.quotes}</h1>

  <button
    type="button"
    onClick={() => {
      if (!draft.items.length) {
        notify('Add items in Invoice Studio first.');
        setTab('invoices');
        return;
      }

      const newQuote = {
        ...draft,
        id: `QTE-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        status: 'draft',
        issueDate: new Date().toISOString().slice(0, 10),
        expiryDate: draft.dueDate || '',
      };

      saveQuoteToDatabase(newQuote);
    }}
    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
  >
    + Create Quote
  </button>
</div>

                {quotes.map((q) => {
                  const client = clients.find((c) => c.id === q.clientId);
                  const total = q.items.reduce((s, i) => s + i.qty * i.price, 0);
                  return (
                    <div
                      key={q.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{q.id}</div>
                        <div className="text-sm text-slate-600">
                          {client?.company} · {formatMoney(total, q.currency, lang)}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={q.status === 'invoiced'}
                        onClick={() => convertQuoteToInvoice(q)}
                        className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {q.status === 'invoiced' ? 'Invoiced' : t.convertToInvoice}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'recurring' && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold text-slate-900">{t.recurring}</h1>
                {recurring.map((r) => {
                  const client = clients.find((c) => c.id === r.clientId);
                  return (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {r.id} · {client?.company}
                        </div>
                        <div className="text-xs text-slate-500">
                          {r.frequency} · {r.startDate} → {r.endDate}
                        </div>
                      </div>
                      <div className="text-base font-bold text-slate-900">
                        {formatMoney(r.amount, r.currency, lang)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'insights' && (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-bold text-slate-900">{t.insights}</h1>
                  <button
                    type="button"
                    onClick={exportCsvReport}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Download className="h-4 w-4" />
                    {t.exportCsv}
                  </button>
                </div>
                <p className="text-sm text-slate-600">
                  Real-time workspace metrics computed directly from {invoices.length} invoices and{' '}
                  {clients.length} clients.
                </p>
              </div>
            )}

            {tab === 'portal' && portalInvoice && (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-xl font-bold text-slate-900">{t.portal}</h1>
                    <p className="text-xs text-slate-500">
                      Token: <code className="font-mono">{portalInvoice.shareToken}</code>
                    </p>
                  </div>
                  <select
                    value={portalToken}
                    onChange={(e) => setPortalToken(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    {invoices.map((inv) => (
                      <option key={inv.id} value={inv.shareToken}>
                        {inv.id} ({inv.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-xl border border-slate-200 p-4 text-sm">
                  <div className="font-bold text-slate-900">
                    {portalInvoice.id} — {portalClient?.company}
                  </div>
                  <div className="mt-1 text-slate-600">
                    Status: <span className="font-semibold uppercase">{portalInvoice.status}</span>
                  </div>
                  <div className="mt-2 font-semibold text-slate-900">
                    Total:{' '}
                    {formatMoney(computeTotals(portalInvoice).total, portalInvoice.currency, lang)}
                  </div>
                </div>
              </div>
            )}

            {tab === 'pricing' && (
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  ['FREE', '$0/mo', '3 invoices/month, basic templates, client CRM'],
                  ['PRO', '$4.99/mo', 'Higher limits, premium templates, insights & recurring'],
                  ['PREMIUM', '$9.99/mo', 'Custom branding, advanced exports & priority tools'],
                ].map(([tier, price, desc]) => (
                  <div
                    key={tier}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-blue-600">{tier}</div>
                      <div className="mt-1 text-3xl font-bold text-slate-900">{price}</div>
                      <p className="mt-3 text-sm text-slate-600">{desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPlan(tier);
                        notify(`Plan updated to ${tier}`);
                      }}
                      className={`mt-6 w-full rounded-xl py-2.5 text-sm font-semibold ${
                        plan === tier
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {plan === tier ? 'Active Plan' : `Select ${tier}`}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      {user && (
        <nav className="fixed bottom-0 inset-x-0 z-30 flex lg:hidden justify-around border-t border-slate-200 bg-white py-2">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
                  active ? 'text-blue-600' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Manual Payment Modal */}
      {paymentModalInvoiceId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={confirmManualPayment}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{t.recordPayment}</h2>
              <button
                type="button"
                onClick={() => setPaymentModalInvoiceId(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Payment Method
              </label>
              <input
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Payment Date
              </label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="inline h-4 w-4 mr-1.5" />
              Confirm Payment
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
