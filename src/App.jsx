import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import SplashScreen from './components/SplashScreen'

const supabaseUrl = 'https://zsvbbhspddjcfkdztyup.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzdmJiaHNwZGRqY2ZrZHp0eXVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2NTIxOTcsImV4cCI6MjA4ODIyODE5N30.8vM-i0dN6jQ7tX-l46aY0h0oH6vR3W8xK9n2cV1mB4A'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ⚠️ CONFIGURAÇÃO DE PRODUÇÃO — CHECKOUT APPMAX & PASSE DE 7 DIAS
const APPMAX_CHECKOUT_URL = 'https://turnlevel.appmax.com.br/checkout/passe-7-dias'
const PASS_PRICE_BRL = 9.47
const PASS_PRICE_LABEL = 'R$ 9,47'
const PASS_DURATION_DAYS = 7
const MASTER_TESTER_EMAIL = 'alexcoe.dev@gmail.com'
const LEGAL_SUPPORT_EMAIL = 'contato@turnlevel.app'

const BRAZIL_DDDS = [
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99'
]

const AGE_OPTIONS = Array.from({ length: 53 }, (_, i) => i + 18)

const SKILL_OPTIONS = [
  'Garçom / Atendente',
  'Cozinha / Ajudante',
  'Chapeiro / Lanches',
  'Barman / Cumim',
  'Caixa / Recepção',
  'Limpeza / Auxiliar de Serviços Gerais',
  'Estoque / Reposição',
  'Entregador / Motoboy',
  'Motorista',
  'Segurança / Portaria',
  'Promotor de Vendas',
  'Eventos / Montagem'
]

const WEEK_DAYS = [
  { value: '', label: 'Todos os dias' },
  { value: '1', label: 'Segunda' },
  { value: '2', label: 'Terça' },
  { value: '3', label: 'Quarta' },
  { value: '4', label: 'Quinta' },
  { value: '5', label: 'Sexta' },
  { value: '6', label: 'Sábado' },
  { value: '0', label: 'Domingo' }
]

function TurnLevelLogo({ size = 'md' }) {
  const box = size === 'sm' ? 'w-8 h-8 rounded-xl' : size === 'lg' ? 'w-11 h-11 rounded-2xl' : 'w-9 h-9 rounded-xl'
  const text = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-xl'
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className={`${box} bg-[#9eff24] flex items-center justify-center shadow-[0_0_18px_rgba(158,255,36,0.35)] shrink-0`}>
        <span className="font-black text-[#050505] text-sm leading-none tracking-tighter">T&gt;</span>
      </div>
      <span className={`${text} font-extrabold tracking-tight text-white`}>
        Turn<span className="text-[#9eff24]">Level</span>
      </span>
    </div>
  )
}

function onlyDigits(val = '') {
  return String(val).replace(/\D/g, '')
}

function formatCpfMask(val = '') {
  const d = onlyDigits(val).slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

function formatCnpjMask(val = '') {
  const d = onlyDigits(val).slice(0, 14)
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
}

function formatShiftHoursMask(val = '') {
  const d = onlyDigits(val).slice(0, 8)
  if (d.length <= 2) return d
  if (d.length <= 4) return `${d.slice(0, 2)}:${d.slice(2)}`
  if (d.length <= 6) return `${d.slice(0, 2)}:${d.slice(2, 4)} às ${d.slice(4)}`
  return `${d.slice(0, 2)}:${d.slice(2, 4)} às ${d.slice(4, 6)}:${d.slice(6)}`
}

function formatCurrencyBRL(num) {
  const n = Number(num || 0)
  return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function maskDocument(doc, type = 'cpf') {
  const d = onlyDigits(doc)
  if (!d) return 'Não informado'
  if (type === 'cnpj' && d.length === 14) {
    return `**.***.${d.slice(5, 8)}/0001-**`
  }
  if (d.length === 11) {
    return `***.${d.slice(3, 6)}.***-${d.slice(9, 11)}`
  }
  return 'Informado'
}

function isPassActive(profile) {
  if (!profile?.pass_expires_at) return false
  const exp = new Date(profile.pass_expires_at).getTime()
  return Number.isFinite(exp) && exp > Date.now()
}

function formatPassExpiration(isoDate) {
  if (!isoDate) return ''
  const dt = new Date(isoDate)
  if (!Number.isFinite(dt.getTime())) return ''
  return dt.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function App() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(false)

  const [authMode, setAuthMode] = useState('login')
  const [authView, setAuthView] = useState('welcome')
  const [role, setRole] = useState('worker')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phoneDdd, setPhoneDdd] = useState('62')
  const [phone, setPhone] = useState('')
  const [cpf, setCpf] = useState('')
  const [cnpj, setCnpj] = useState('')
  const [age, setAge] = useState('22')
  const [sector, setSector] = useState('')
  const [bio, setBio] = useState('')
  const [maxDistance, setMaxDistance] = useState('Até 20 km')
  const [selectedSkills, setSelectedSkills] = useState([])
  const [customSkill, setCustomSkill] = useState('')
  const [cep, setCep] = useState('')
  const [stateUf, setStateUf] = useState('')
  const [city, setCity] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [address, setAddress] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authMessage, setAuthMessage] = useState('')

  const [activeTab, setActiveTab] = useState('shifts')
  const [publishType, setPublishType] = useState('shift')
  const [shifts, setShifts] = useState([])
  const [loadingShifts, setLoadingShifts] = useState(false)
  const [cityFilter, setCityFilter] = useState('')
  const [dayFilter, setDayFilter] = useState('')

  const [title, setTitle] = useState('')
  const [vacancies, setVacancies] = useState('1')
  const [workload, setWorkload] = useState('6 horas')
  const [employmentType, setEmploymentType] = useState('CLT / Efetivo')
  const [workSchedule, setWorkSchedule] = useState('Segunda a Sexta')
  const [salaryPeriod, setSalaryPeriod] = useState('/ mês')
  const [payRate, setPayRate] = useState('')
  const [shiftDate, setShiftDate] = useState('')
  const [shiftHours, setShiftHours] = useState('')
  const [transportInfo, setTransportInfo] = useState('Vale-transporte pago')
  const [mealInfo, setMealInfo] = useState('Alimentação no local')
  const [vehicleRequired, setVehicleRequired] = useState('Não exige veículo')
  const [shiftNeighborhood, setShiftNeighborhood] = useState('')
  const [shiftStreet, setShiftStreet] = useState('')
  const [requirements, setRequirements] = useState('')

  const [editingShift, setEditingShift] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)

  const [applications, setApplications] = useState([])
  const [allReviews, setAllReviews] = useState([])
  const [selectedShiftModal, setSelectedShiftModal] = useState(null)
  const [selectedWorkerModal, setSelectedWorkerModal] = useState(null)

  const [reviewModalApp, setReviewModalApp] = useState(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  const [showPassModal, setShowPassModal] = useState(false)
  const [activatingPass, setActivatingPass] = useState(false)
  const [showPushPrompt, setShowPushPrompt] = useState(false)
  const [pushEnabled, setPushEnabled] = useState(false)
  const [pushLoading, setPushLoading] = useState(false)
  const [showInstallGuide, setShowInstallGuide] = useState(false)
  const [legalModalDoc, setLegalModalDoc] = useState(null)
  const [masterRoleOverride, setMasterRoleOverride] = useState(null)

  const notifiedShiftIdsRef = useRef(new Set())
  const notifiedAppIdsRef = useRef(new Set())

  const isMasterTester = useMemo(() => {
    const userEmail = (session?.user?.email || '').trim().toLowerCase()
    return userEmail === MASTER_TESTER_EMAIL.toLowerCase()
  }, [session?.user?.email])

  const activeRole = useMemo(() => {
    if (isMasterTester && masterRoleOverride) {
      return masterRoleOverride
    }
    return profile?.role || role || 'worker'
  }, [isMasterTester, masterRoleOverride, profile?.role, role])

  const passActive = useMemo(() => isPassActive(profile), [profile])
  const isJobsTab = activeTab === 'jobs'

  const filteredListings = useMemo(() => {
    const targetType = isJobsTab ? 'job' : 'shift'
    return shifts.filter((item) => {
      const itemType = item.post_type || 'shift'
      return itemType === targetType
    })
  }, [shifts, isJobsTab])

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPushEnabled(Notification.permission === 'granted')
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const checkoutStatus = params.get('checkout') || params.get('payment') || params.get('status')
    if (checkoutStatus && ['success', 'approved', 'paid', 'completed'].includes(checkoutStatus.toLowerCase())) {
      setShowPassModal(true)
      setAuthMessage('Pagamento identificado no retorno do checkout! Toque em "Confirmar e Liberar Passe de 7 Dias" para ativar seu acesso.')
    }
  }, [])

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return
      setSession(s)
      setAuthReady(true)
      if (s?.user) {
        fetchProfile(s.user)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!mounted) return
      setSession(s)
      setAuthReady(true)
      if (s?.user) {
        fetchProfile(s.user)
      } else {
        setProfile(null)
        setMasterRoleOverride(null)
        setShowPushPrompt(false)
        setShowPassModal(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!session?.user) return
    fetchShifts('', '')
    fetchAllReviews()
  }, [session?.user?.id])

  useEffect(() => {
    if (!session?.user || !profile) return
    fetchApplications(profile)
  }, [session?.user?.id, profile?.id, activeRole])

  useEffect(() => {
    if (!session?.user || !profile) return

    const channel = supabase
      .channel('turnlevel-realtime-alerts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'shifts' }, (payload) => {
        const newShift = payload.new
        if (!newShift || newShift.company_id === session.user.id) return
        fetchShifts(cityFilter, dayFilter)

        if (activeRole === 'worker' && !notifiedShiftIdsRef.current.has(newShift.id)) {
          notifiedShiftIdsRef.current.add(newShift.id)
          const isJobPost = newShift.post_type === 'job'
          triggerBrowserNotification(
            isJobPost ? 'Nova vaga de trabalho na região!' : 'Novo turno disponível na região!',
            `${newShift.title} • R$ ${formatCurrencyBRL(newShift.pay_rate)} • ${newShift.location || 'Próximo a você'}`
          )
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'applications' }, (payload) => {
        const newApp = payload.new
        if (!newApp) return
        fetchApplications(profile)

        if (activeRole === 'company' && !notifiedAppIdsRef.current.has(newApp.id)) {
          notifiedAppIdsRef.current.add(newApp.id)
          triggerBrowserNotification(
            'Nova candidatura recebida!',
            'Um trabalhador acabou de se candidatar. Abra a aba Candidatos para analisar.'
          )
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'applications' }, () => {
        fetchApplications(profile)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [session?.user?.id, profile?.id, activeRole, cityFilter, dayFilter])

  function triggerBrowserNotification(notifTitle, notifBody) {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    if (Notification.permission !== 'granted') return
    try {
      new Notification(notifTitle, {
        body: notifBody,
        icon: profile?.avatar_url || '/favicon.ico'
      })
    } catch (_) {}
  }

  async function handleActivatePushNotifications() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Seu navegador não suporta notificações push neste dispositivo.')
      return
    }
    setPushLoading(true)
    try {
      const permission = await Notification.requestPermission()
      const granted = permission === 'granted'
      setPushEnabled(granted)
      setShowPushPrompt(false)
      if (granted) {
        new Notification('TurnLevel Ativado!', {
          body: activeRole === 'company'
            ? 'Você receberá alertas quando novos candidatos se inscreverem.'
            : 'Você receberá alertas de novos turnos e vagas na sua região.'
        })
      } else {
        alert('Permissão não concedida. Você pode ativar nas configurações do navegador quando quiser.')
      }
    } finally {
      setPushLoading(false)
    }
  }

  function handleOpenCheckoutAppmax() {
    if (!session?.user) return
    const separator = APPMAX_CHECKOUT_URL.includes('?') ? '&' : '?'
    const checkoutUrl = `${APPMAX_CHECKOUT_URL}${separator}email=${encodeURIComponent(session.user.email || '')}&external_reference=${encodeURIComponent(session.user.id)}`
    window.open(checkoutUrl, '_blank', 'noopener,noreferrer')
  }

  async function handleConfirmAndActivatePass() {
    if (!session?.user) return
    setActivatingPass(true)
    try {
      const expiresAt = new Date(Date.now() + PASS_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString()
      const { error } = await supabase
        .from('profiles')
        .update({ pass_expires_at: expiresAt })
        .eq('id', session.user.id)

      if (error) {
        alert('Não foi possível liberar o passe agora: ' + error.message)
        return
      }

      setProfile((prev) => ({ ...(prev || {}), pass_expires_at: expiresAt }))
      setShowPassModal(false)
      alert(`Passe de ${PASS_DURATION_DAYS} dias ativado com sucesso até ${formatPassExpiration(expiresAt)}! Suas candidaturas estão liberadas.`)
    } finally {
      setActivatingPass(false)
    }
  }

  function handleSwitchMasterRole(targetRole) {
    if (!isMasterTester) return
    setMasterRoleOverride(targetRole)
    setActiveTab('shifts')
    if (targetRole === 'company') {
      setPublishType('shift')
    }
  }

  async function fetchProfile(user) {
    setLoadingProfile(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (error) {
        console.error('Erro ao buscar perfil:', error)
        return
      }

      if (data) {
        setProfile(data)
        setFullName(data.full_name || '')
        setPhoneDdd(data.phone_ddd || '62')
        setPhone(data.phone || '')
        setCpf(data.cpf ? formatCpfMask(data.cpf) : '')
        setCnpj(data.cnpj ? formatCnpjMask(data.cnpj) : '')
        setAge(data.age ? String(data.age) : '22')
        setSector(data.sector || '')
        setBio(data.bio || '')
        setMaxDistance(data.max_distance || 'Até 20 km')
        setCep(data.cep || '')
        setStateUf(data.state || '')
        setCity(data.city || '')
        setNeighborhood(data.neighborhood || '')
        setAddress(data.address || '')
        setAvatarPreview(data.avatar_url || '')
        if (data.city && !cityFilter) {
          setCityFilter(data.city)
          fetchShifts(data.city, dayFilter)
        }
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
          setShowPushPrompt(true)
        }
      } else {
        const meta = user.user_metadata || {}
        const fallbackRole = meta.role || role || 'worker'
        const fallbackName = meta.full_name || user.email?.split('@')[0] || 'Usuário'
        const newProfilePayload = {
          id: user.id,
          role: fallbackRole,
          full_name: fallbackName,
          phone_ddd: meta.phone_ddd || '62',
          phone: meta.phone || '',
          cpf: meta.cpf || '',
          cnpj: meta.cnpj || '',
          age: meta.age ? Number(meta.age) : null,
          sector: meta.sector || '',
          bio: meta.bio || '',
          max_distance: meta.max_distance || 'Até 20 km',
          skills: meta.skills || '',
          cep: meta.cep || '',
          state: meta.state || '',
          city: meta.city || '',
          neighborhood: meta.neighborhood || '',
          address: meta.address || '',
          avatar_url: meta.avatar_url || ''
        }

        const { data: inserted, error: insertErr } = await supabase
          .from('profiles')
          .upsert(newProfilePayload)
          .select()
          .single()

        if (!insertErr && inserted) {
          setProfile(inserted)
          setFullName(inserted.full_name || '')
          setCity(inserted.city || '')
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
            setShowPushPrompt(true)
          }
        }
      }
    } finally {
      setLoadingProfile(false)
    }
  }

  async function handleCepLookup(rawCep) {
    const clean = onlyDigits(rawCep).slice(0, 8)
    const formatted = clean.length > 5 ? `${clean.slice(0, 5)}-${clean.slice(5)}` : clean
    setCep(formatted)

    if (clean.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`)
        const json = await res.json()
        if (!json.erro) {
          setStateUf(json.uf || '')
          setCity(json.localidade || '')
          setNeighborhood(json.bairro || '')
          setAddress(json.logradouro || '')
        }
      } catch (_) {}
    }
  }

  function toggleSkill(skill) {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    )
  }

  async function uploadAvatarIfNeeded(userId) {
    if (!avatarFile) return profile?.avatar_url || ''
    const ext = avatarFile.name.split('.').pop() || 'jpg'
    const filePath = `${userId}/${Date.now()}.${ext}`

    const { error: upErr } = await supabase.storage
      .from('avatars')
      .upload(filePath, avatarFile, { upsert: true })

    if (upErr) {
      console.error('Erro upload avatar:', upErr)
      return profile?.avatar_url || ''
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
    return data?.publicUrl || ''
  }

  async function handleAuthSubmit(e) {
    e.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')

    try {
      if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })
        if (error) {
          setAuthMessage(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message)
        }
      } else {
        if (!fullName.trim()) {
          setAuthMessage('Informe seu nome ou o nome da empresa.')
          setAuthLoading(false)
          return
        }
        if (role === 'company' && onlyDigits(cnpj).length !== 14) {
          setAuthMessage('Informe um CNPJ válido com 14 dígitos.')
          setAuthLoading(false)
          return
        }
        if (role === 'worker' && onlyDigits(cpf).length !== 11) {
          setAuthMessage('Informe um CPF válido com 11 dígitos.')
          setAuthLoading(false)
          return
        }

        const combinedSkills = [
          ...selectedSkills,
          ...(customSkill.trim() ? [customSkill.trim()] : [])
        ].join(', ')

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              role,
              full_name: fullName.trim(),
              phone_ddd: phoneDdd,
              phone: onlyDigits(phone),
              cpf: onlyDigits(cpf),
              cnpj: onlyDigits(cnpj),
              age: role === 'worker' ? Number(age) : null,
              sector: role === 'company' ? sector.trim() : '',
              bio: role === 'company' ? bio.trim() : '',
              max_distance: role === 'worker' ? maxDistance : '',
              skills: role === 'worker' ? combinedSkills : '',
              cep: onlyDigits(cep),
              state: stateUf.trim().toUpperCase(),
              city: city.trim(),
              neighborhood: neighborhood.trim(),
              address: address.trim()
            }
          }
        })

        if (error) {
          setAuthMessage(error.message)
        } else if (data?.user) {
          const avatarUrl = data.session ? await uploadAvatarIfNeeded(data.user.id) : ''
          if (data.session) {
            await supabase.from('profiles').upsert({
              id: data.user.id,
              role,
              full_name: fullName.trim(),
              phone_ddd: phoneDdd,
              phone: onlyDigits(phone),
              cpf: onlyDigits(cpf),
              cnpj: onlyDigits(cnpj),
              age: role === 'worker' ? Number(age) : null,
              sector: role === 'company' ? sector.trim() : '',
              bio: role === 'company' ? bio.trim() : '',
              max_distance: role === 'worker' ? maxDistance : '',
              skills: role === 'worker' ? combinedSkills : '',
              cep: onlyDigits(cep),
              state: stateUf.trim().toUpperCase(),
              city: city.trim(),
              neighborhood: neighborhood.trim(),
              address: address.trim(),
              avatar_url: avatarUrl
            })
            await fetchProfile(data.user)
          } else {
            setAuthMessage('Cadastro realizado! Verifique seu e-mail para confirmar a conta e entrar.')
          }
        }
      }
    } finally {
      setAuthLoading(false)
    }
  }

  async function handleUpdateProfile(e) {
    e.preventDefault()
    if (!session?.user) return
    setAuthLoading(true)
    try {
      const avatarUrl = await uploadAvatarIfNeeded(session.user.id)
      const combinedSkills = [
        ...selectedSkills,
        ...(customSkill.trim() ? [customSkill.trim()] : [])
      ].join(', ')

      const updates = {
        full_name: fullName.trim(),
        phone_ddd: phoneDdd,
        phone: onlyDigits(phone),
        cpf: onlyDigits(cpf),
        cnpj: onlyDigits(cnpj),
        age: activeRole === 'worker' ? Number(age) : profile?.age || null,
        sector: activeRole === 'company' ? sector.trim() : profile?.sector || '',
        bio: activeRole === 'company' ? bio.trim() : profile?.bio || '',
        max_distance: activeRole === 'worker' ? maxDistance : profile?.max_distance || '',
        ...(combinedSkills ? { skills: combinedSkills } : {}),
        cep: onlyDigits(cep),
        state: stateUf.trim().toUpperCase(),
        city: city.trim(),
        neighborhood: neighborhood.trim(),
        address: address.trim(),
        avatar_url: avatarUrl
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', session.user.id)
        .select()
        .single()

      if (error) {
        alert('Erro ao salvar perfil: ' + error.message)
      } else {
        setProfile(data)
        setAvatarFile(null)
        alert('Dados atualizados com sucesso!')
      }
    } finally {
      setAuthLoading(false)
    }
  }

  async function fetchShifts(cityQuery = '', dayQuery = '') {
    setLoadingShifts(true)
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select(`
          *,
          company:profiles!shifts_company_id_fkey (
            id, full_name, avatar_url, cnpj, city, neighborhood, bio, phone_ddd, phone
          )
        `)
        .eq('status', 'open')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Erro ao buscar turnos:', error)
        return
      }

      let list = data || []
      if (cityQuery.trim()) {
        const q = cityQuery.trim().toLowerCase()
        list = list.filter((s) => (s.location || '').toLowerCase().includes(q))
      }
      if (dayQuery !== '') {
        const targetDay = Number(dayQuery)
        list = list.filter((s) => {
          if ((s.post_type || 'shift') === 'job') return false
          if (!s.shift_date) return false
          return new Date(s.shift_date).getDay() === targetDay
        })
      }
      setShifts(list)
    } finally {
      setLoadingShifts(false)
    }
  }

  async function handleCreateShift(e) {
    e.preventDefault()
    if (!session?.user) return

    const normalizedPay = Number(String(payRate).replace(',', '.'))
    if (!Number.isFinite(normalizedPay) || normalizedPay <= 0) {
      alert('Informe um valor válido maior que zero.')
      return
    }

    const isJobPost = publishType === 'job'
    if (!isJobPost && !shiftDate) {
      alert('Escolha a data e horário do turno.')
      return
    }

    const combinedLocation = `${shiftNeighborhood.trim() || neighborhood || 'Centro'} - ${city || cityFilter || 'Cidade'}`
    const parsedShiftDate = isJobPost
      ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      : new Date(shiftDate).toISOString()

    const payload = {
      company_id: session.user.id,
      post_type: isJobPost ? 'job' : 'shift',
      title: title.trim(),
      vacancies: Number(vacancies) || 1,
      workload: isJobPost ? workSchedule : workload,
      employment_type: isJobPost ? employmentType : null,
      work_schedule: isJobPost ? workSchedule : null,
      salary_period: isJobPost ? salaryPeriod : '/ turno',
      pay_rate: normalizedPay,
      shift_date: parsedShiftDate,
      shift_hours: shiftHours.trim(),
      transport_info: transportInfo,
      meal_info: mealInfo,
      vehicle_required: vehicleRequired,
      location: combinedLocation,
      shift_neighborhood: shiftNeighborhood.trim(),
      shift_street: shiftStreet.trim(),
      requirements: requirements.trim(),
      status: 'open'
    }

    const { error } = await supabase.from('shifts').insert(payload)
    if (error) {
      alert('Erro ao publicar: ' + error.message)
      return
    }

    setTitle('')
    setPayRate('')
    setShiftDate('')
    setShiftHours('')
    setShiftNeighborhood('')
    setShiftStreet('')
    setRequirements('')
    setActiveTab(isJobPost ? 'jobs' : 'shifts')
    fetchShifts(cityFilter, dayFilter)
    alert(isJobPost ? 'Vaga de trabalho publicada com sucesso!' : 'Turno publicado com sucesso!')
  }

  function handleOpenEditShift(shiftItem) {
    const isJobItem = (shiftItem.post_type || 'shift') === 'job'
    let localDateValue = ''
    if (shiftItem.shift_date) {
      const dt = new Date(shiftItem.shift_date)
      if (Number.isFinite(dt.getTime())) {
        const offset = dt.getTimezoneOffset() * 60000
        localDateValue = new Date(dt.getTime() - offset).toISOString().slice(0, 16)
      }
    }

    setEditingShift({
      id: shiftItem.id,
      post_type: isJobItem ? 'job' : 'shift',
      title: shiftItem.title || '',
      vacancies: String(shiftItem.vacancies || 1),
      workload: shiftItem.workload || '6 horas',
      employment_type: shiftItem.employment_type || 'CLT / Efetivo',
      work_schedule: shiftItem.work_schedule || shiftItem.workload || 'Segunda a Sexta',
      salary_period: shiftItem.salary_period || (isJobItem ? '/ mês' : '/ turno'),
      pay_rate: shiftItem.pay_rate != null ? String(shiftItem.pay_rate).replace('.', ',') : '',
      shift_date: localDateValue,
      shift_hours: shiftItem.shift_hours || '',
      vehicle_required: shiftItem.vehicle_required || 'Não exige veículo',
      shift_neighborhood: shiftItem.shift_neighborhood || '',
      shift_street: shiftItem.shift_street || '',
      location: shiftItem.location || '',
      requirements: shiftItem.requirements || '',
      status: shiftItem.status || 'open'
    })
  }

  async function handleSaveEditShift(e) {
    e.preventDefault()
    if (!editingShift || !session?.user) return

    const normalizedPay = Number(String(editingShift.pay_rate).replace(',', '.'))
    if (!Number.isFinite(normalizedPay) || normalizedPay <= 0) {
      alert('Informe um valor válido maior que zero.')
      return
    }

    const isJobItem = editingShift.post_type === 'job'
    if (!isJobItem && !editingShift.shift_date) {
      alert('Informe a data do turno.')
      return
    }

    setSavingEdit(true)
    try {
      const cityPart = (editingShift.location || '').split(' - ')[1] || city || cityFilter || 'Cidade'
      const updatedLocation = `${editingShift.shift_neighborhood.trim() || 'Centro'} - ${cityPart.trim()}`
      const updatedDate = editingShift.shift_date
        ? new Date(editingShift.shift_date).toISOString()
        : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

      const { error } = await supabase
        .from('shifts')
        .update({
          title: editingShift.title.trim(),
          vacancies: Number(editingShift.vacancies) || 1,
          workload: isJobItem ? editingShift.work_schedule : editingShift.workload,
          employment_type: isJobItem ? editingShift.employment_type : null,
          work_schedule: isJobItem ? editingShift.work_schedule : null,
          salary_period: isJobItem ? editingShift.salary_period : '/ turno',
          pay_rate: normalizedPay,
          shift_date: updatedDate,
          shift_hours: editingShift.shift_hours.trim(),
          vehicle_required: editingShift.vehicle_required,
          shift_neighborhood: editingShift.shift_neighborhood.trim(),
          shift_street: editingShift.shift_street.trim(),
          location: updatedLocation,
          requirements: editingShift.requirements.trim(),
          status: editingShift.status
        })
        .eq('id', editingShift.id)
        .eq('company_id', session.user.id)

      if (error) {
        alert('Erro ao salvar alterações: ' + error.message)
        return
      }

      setEditingShift(null)
      fetchShifts(cityFilter, dayFilter)
      alert('Publicação atualizada com sucesso!')
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleDeleteShift(shiftId) {
    if (!session?.user) return
    const confirmed = window.confirm('Tem certeza que deseja excluir esta publicação?')
    if (!confirmed) return

    const { error } = await supabase
      .from('shifts')
      .delete()
      .eq('id', shiftId)
      .eq('company_id', session.user.id)

    if (error) {
      alert('Erro ao excluir: ' + error.message)
      return
    }

    setShifts((prev) => prev.filter((s) => s.id !== shiftId))
    alert('Publicação excluída.')
  }

  async function handleApply(shiftId) {
    if (!session?.user) return

    if (activeRole === 'worker' && !passActive) {
      setShowPassModal(true)
      return
    }

    const { error } = await supabase.from('applications').insert({
      shift_id: shiftId,
      worker_id: session.user.id,
      status: 'pending'
    })

    if (error) {
      if (error.code === '23505') {
        alert('Você já enviou candidatura para esta oportunidade.')
      } else {
        alert('Erro ao candidatar-se: ' + error.message)
      }
      return
    }

    await fetchApplications(profile)
    setSelectedShiftModal(null)
    alert('Candidatura enviada com sucesso! Acompanhe na aba Candidaturas.')
  }

  async function fetchApplications(currentProfile) {
    if (!session?.user) return
    const roleToUse = isMasterTester && masterRoleOverride
      ? masterRoleOverride
      : (currentProfile?.role || activeRole)

    if (roleToUse === 'company') {
      const { data: myShifts } = await supabase
        .from('shifts')
        .select('id')
        .eq('company_id', session.user.id)

      const shiftIds = (myShifts || []).map((s) => s.id)
      if (shiftIds.length === 0) {
        setApplications([])
        return
      }

      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          shift:shifts!applications_shift_id_fkey (*),
          worker:profiles!applications_worker_id_fkey (*)
        `)
        .in('shift_id', shiftIds)
        .order('created_at', { ascending: false })

      if (!error) setApplications(data || [])
    } else {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          shift:shifts!applications_shift_id_fkey (
            *,
            company:profiles!shifts_company_id_fkey (*)
          )
        `)
        .eq('worker_id', session.user.id)
        .order('created_at', { ascending: false })

      if (!error) setApplications(data || [])
    }
  }

  async function handleApplicationStatus(appId, shiftId, newStatus) {
    const { error } = await supabase
      .from('applications')
      .update({ status: newStatus })
      .eq('id', appId)

    if (error) {
      alert('Erro ao atualizar candidatura: ' + error.message)
      return
    }

    if (newStatus === 'accepted') {
      const { count } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('shift_id', shiftId)
        .eq('status', 'accepted')

      const targetShift = shifts.find((s) => s.id === shiftId)
      const maxVac = Number(targetShift?.vacancies || 1)
      if ((count || 0) >= maxVac) {
        await supabase.from('shifts').update({ status: 'filled' }).eq('id', shiftId)
      }
    }

    await fetchApplications(profile)
    await fetchShifts(cityFilter, dayFilter)
    setSelectedWorkerModal(null)
  }

  async function fetchAllReviews() {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey (id, full_name, role)
      `)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setAllReviews(data)
    }
  }

  function getReputationStats(userId) {
    if (!userId) return { avg: null, count: 0, reviews: [] }
    const userReviews = allReviews.filter((r) => r.reviewed_id === userId)
    if (userReviews.length === 0) return { avg: null, count: 0, reviews: [] }
    const sum = userReviews.reduce((acc, item) => acc + Number(item.rating || 0), 0)
    const avg = (sum / userReviews.length).toFixed(1)
    return { avg, count: userReviews.length, reviews: userReviews }
  }

  function handleConfirmShiftEndAndOpenReview(app) {
    setReviewModalApp(app)
    setReviewRating(5)
    setReviewComment('')
  }

  async function handleSubmitReview(e) {
    e.preventDefault()
    if (!reviewModalApp || !session?.user) return
    setSubmittingReview(true)

    try {
      const reviewedId = activeRole === 'company'
        ? reviewModalApp.worker_id
        : reviewModalApp.shift?.company_id

      if (!reviewedId) {
        alert('Não foi possível identificar o usuário avaliado.')
        return
      }

      const { error } = await supabase.from('reviews').insert({
        application_id: reviewModalApp.id,
        shift_id: reviewModalApp.shift_id,
        reviewer_id: session.user.id,
        reviewed_id: reviewedId,
        rating: Number(reviewRating),
        comment: reviewComment.trim()
      })

      if (error) {
        if (error.code === '23505') {
          alert('Você já avaliou esta participação.')
        } else {
          alert('Erro ao enviar avaliação: ' + error.message)
        }
        return
      }

      await fetchAllReviews()
      setReviewModalApp(null)
      alert('Participação confirmada e avaliação registrada com sucesso!')
    } finally {
      setSubmittingReview(false)
    }
  }

  const myReputation = useMemo(() => {
    if (!session?.user?.id) return { avg: null, count: 0, reviews: [] }
    return getReputationStats(session.user.id)
  }, [session?.user?.id, allReviews])

  const myCompletedCount = useMemo(() => {
    return applications.filter((a) => a.status === 'accepted').length
  }, [applications])

  function renderLegalFooter() {
    return (
      <footer className="pt-4 pb-2 text-center space-y-2 border-t border-neutral-900/90">
        <div className="flex items-center justify-center gap-4 text-xs font-semibold text-neutral-400">
          <button
            type="button"
            onClick={() => setLegalModalDoc('terms')}
            className="hover:text-lime-400 underline underline-offset-4 transition"
          >
            Termos de Uso
          </button>
          <span className="text-neutral-700">•</span>
          <button
            type="button"
            onClick={() => setLegalModalDoc('privacy')}
            className="hover:text-lime-400 underline underline-offset-4 transition"
          >
            Política de Privacidade
          </button>
        </div>
        <p className="text-[11px] text-neutral-500">
          TurnLevel • Intermediação de turnos e vagas • Suporte: {LEGAL_SUPPORT_EMAIL}
        </p>
      </footer>
    )
  }

  function renderLegalModal() {
    if (!legalModalDoc) return null
    const isTerms = legalModalDoc === 'terms'

    return (
      <div
        className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4"
        onClick={() => setLegalModalDoc(null)}
      >
        <div
          className="bg-[#111111] border border-neutral-800 text-white rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[88vh] overflow-y-auto shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-lime-400 text-black px-2.5 py-0.5 rounded-full">
                Documento Institucional
              </span>
              <h3 className="text-lg font-extrabold text-white mt-1">
                {isTerms ? 'Termos de Uso — TurnLevel' : 'Política de Privacidade (LGPD) — TurnLevel'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLegalModalDoc(null)}
              className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold flex items-center justify-center"
            >
              ✕
            </button>
          </div>

          {isTerms ? (
            <div className="space-y-3 text-xs text-neutral-300 leading-relaxed">
              <p>
                <strong className="text-white">1. Natureza da Plataforma:</strong> O TurnLevel atua como plataforma digital de conexão e divulgação entre empresas contratantes e trabalhadores/candidatos interessados em turnos pontuais e vagas de trabalho. O TurnLevel não é empregador direto dos trabalhadores nem parte nos contratos ou acordos firmados entre as partes.
              </p>
              <p>
                <strong className="text-white">2. Responsabilidade das Partes:</strong> A empresa contratante é integralmente responsável pela veracidade das informações da vaga ou turno, condições de segurança, horários e pagamento combinado. O trabalhador é responsável pela veracidade de seus dados cadastrais, habilitações exigidas (como CNH/veículo quando aplicável) e pontualidade.
              </p>
              <p>
                <strong className="text-white">3. Passe de 7 Dias:</strong> A liberação de candidaturas ilimitadas para trabalhadores ocorre mediante aquisição do Passe de 7 Dias ({PASS_PRICE_LABEL}), válido por {PASS_DURATION_DAYS} dias corridos a partir da ativação, sem renovação automática indesejada.
              </p>
              <p>
                <strong className="text-white">4. Conduta e Avaliações:</strong> Práticas fraudulentas, assédio, discriminação ou descumprimento reiterado podem resultar em suspensão ou bloqueio da conta. As avaliações refletem experiências entre usuários da plataforma.
              </p>
              <p>
                <strong className="text-white">5. Suporte e Foro:</strong> Dúvidas ou solicitações podem ser enviadas para <span className="text-lime-400">{LEGAL_SUPPORT_EMAIL}</span>. Aplica-se a legislação brasileira vigente.
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-xs text-neutral-300 leading-relaxed">
              <p>
                <strong className="text-white">1. Compromisso com a LGPD:</strong> Tratamos seus dados pessoais em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), prezando pela transparência, finalidade e segurança.
              </p>
              <p>
                <strong className="text-white">2. Dados Coletados:</strong> Coletamos dados fornecidos por você no cadastro e no perfil, como nome, e-mail, telefone/WhatsApp, cidade, bairro, endereço/CEP, foto de perfil, habilidades e, conforme o perfil, CPF ou CNPJ, além de registros de candidaturas, publicações e avaliações.
              </p>
              <p>
                <strong className="text-white">3. Finalidade do Uso:</strong> Utilizamos os dados para autenticar sua conta, exibir turnos e vagas relevantes na sua região, viabilizar o contato entre empresa e candidato após aceite/interação na plataforma, operar o Passe de 7 Dias e prevenir fraudes.
              </p>
              <p>
                <strong className="text-white">4. Compartilhamento e Segurança:</strong> Não vendemos seus dados pessoais. Informações de contato e perfil são compartilhadas no contexto da conexão entre empresa e candidato dentro da plataforma, e armazenadas em infraestrutura com controles de acesso.
              </p>
              <p>
                <strong className="text-white">5. Seus Direitos:</strong> Você pode atualizar seus dados diretamente na aba Perfil ou solicitar esclarecimentos, correção ou exclusão de conta pelo e-mail <span className="text-lime-400">{LEGAL_SUPPORT_EMAIL}</span>.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setLegalModalDoc(null)}
            className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs py-3 rounded-xl transition"
          >
            Entendi e Fechar
          </button>
        </div>
      </div>
    )
  }

  function renderPassModal() {
    if (!showPassModal) return null
    return (
      <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4" onClick={() => setShowPassModal(false)}>
        <div className="bg-[#111111] border border-lime-400/40 text-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-lime-400 text-black px-2.5 py-0.5 rounded-full">
                Passe de 7 Dias • {PASS_PRICE_LABEL}
              </span>
              <h3 className="text-lg font-extrabold text-white mt-1.5">
                {passActive ? 'Seu Passe de 7 Dias está ativo' : 'Liberar candidaturas por 7 dias'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowPassModal(false)}
              className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold flex items-center justify-center"
            >
              ✕
            </button>
          </div>

          {passActive ? (
            <div className="bg-[#050505] border border-lime-400/30 rounded-2xl p-4 space-y-1.5 text-xs">
              <p className="text-lime-400 font-extrabold">✓ Candidaturas ilimitadas liberadas</p>
              <p className="text-neutral-300">
                Válido até: <strong className="text-white">{formatPassExpiration(profile?.pass_expires_at)}</strong>
              </p>
              <p className="text-neutral-400">
                Sem cobrança recorrente automática. Quando desejar, você pode ativar um novo passe de 7 dias.
              </p>
            </div>
          ) : (
            <div className="bg-[#050505] border border-neutral-800 rounded-2xl p-4 space-y-2 text-xs text-neutral-300">
              <p className="text-white font-bold text-sm">Valor único: {PASS_PRICE_LABEL} por 7 dias</p>
              <p>• Candidate-se a quantos turnos e vagas quiser durante 7 dias.</p>
              <p>• Sem assinatura automática escondida: você paga apenas quando quiser ativar 7 dias de acesso.</p>
              <p>• Pagamento processado com segurança via Appmax.</p>
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleOpenCheckoutAppmax}
              className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-2xl transition"
            >
              {passActive ? `Renovar / Abrir Checkout (${PASS_PRICE_LABEL})` : `Pagar ${PASS_PRICE_LABEL} na Appmax`}
            </button>

            <button
              type="button"
              onClick={handleConfirmAndActivatePass}
              disabled={activatingPass}
              className="w-full bg-neutral-900 hover:bg-neutral-800 border border-lime-400/50 text-lime-400 font-extrabold text-xs py-3 rounded-2xl transition"
            >
              {activatingPass ? 'Liberando acesso...' : 'Já paguei / Confirmar e Liberar 7 Dias'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  function renderPushPromptModal() {
    if (!showPushPrompt || pushEnabled) return null
    return (
      <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowPushPrompt(false)}>
        <div className="bg-[#111111] border border-neutral-800 text-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <div className="space-y-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-lime-400 text-black px-2.5 py-0.5 rounded-full">
              Alertas em Tempo Real
            </span>
            <h3 className="text-lg font-extrabold text-white pt-1">Ativar notificações do TurnLevel?</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {activeRole === 'company'
                ? 'Seja avisado na hora quando um trabalhador se candidatar aos seus turnos ou vagas.'
                : 'Receba avisos rápidos quando surgirem novos turnos e vagas na sua região.'}
            </p>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowPushPrompt(false)}
              className="w-1/3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-xs py-3 rounded-xl transition"
            >
              Agora não
            </button>
            <button
              type="button"
              onClick={handleActivatePushNotifications}
              disabled={pushLoading}
              className="w-2/3 bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs py-3 rounded-xl transition"
            >
              {pushLoading ? 'Ativando...' : 'Ativar Notificações'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  function renderInstallGuideModal() {
    if (!showInstallGuide) return null
    return (
      <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4" onClick={() => setShowInstallGuide(false)}>
        <div className="bg-[#111111] border border-neutral-800 text-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
            <h3 className="text-base font-extrabold text-white">Instalar TurnLevel na Tela Inicial</h3>
            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold flex items-center justify-center"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3 text-xs text-neutral-300 leading-relaxed">
            <div className="bg-[#050505] border border-neutral-800 rounded-2xl p-3.5 space-y-1">
              <p className="font-extrabold text-lime-400">iPhone / iPad (Safari)</p>
              <p>1. Abra o site no Safari.</p>
              <p>2. Toque no botão <strong className="text-white">Compartilhar</strong> (quadrado com seta para cima).</p>
              <p>3. Role e toque em <strong className="text-white">Adicionar à Tela de Início</strong>.</p>
            </div>

            <div className="bg-[#050505] border border-neutral-800 rounded-2xl p-3.5 space-y-1">
              <p className="font-extrabold text-lime-400">Android (Chrome)</p>
              <p>1. Abra o site no Chrome.</p>
              <p>2. Toque nos <strong className="text-white">três pontinhos (⋮)</strong> no canto superior direito.</p>
              <p>3. Toque em <strong className="text-white">Adicionar à tela inicial</strong> ou <strong className="text-white">Instalar aplicativo</strong>.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowInstallGuide(false)}
            className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs py-3 rounded-xl transition"
          >
            Fechar Guia
          </button>
        </div>
      </div>
    )
  }

  if (!authReady) {
    return (
      <div className="fixed inset-0 bg-[#050505] text-white flex items-center justify-center">
        <SplashScreen />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col justify-between p-4">
        <SplashScreen />

        <div className="max-w-md w-full mx-auto my-auto py-6 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <TurnLevelLogo size="lg" />
            <p className="text-xs text-neutral-400 max-w-xs">
              Turnos extras e vagas rápidas conectando empresas e profissionais da sua região.
            </p>
          </div>

          {authView === 'welcome' ? (
            <div className="bg-[#111111] border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="space-y-1">
                <h1 className="text-xl font-extrabold text-white">Bem-vindo ao TurnLevel</h1>
                <p className="text-xs text-neutral-400">
                  Escolha como deseja continuar para acessar turnos e vagas.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('login')
                  setAuthView('form')
                  setAuthMessage('')
                }}
                className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-2xl transition"
              >
                Entrar na minha conta
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('register')
                  setAuthView('form')
                  setAuthMessage('')
                }}
                className="w-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white font-bold text-sm py-3.5 rounded-2xl transition"
              >
                Criar nova conta
              </button>

              <button
                type="button"
                onClick={() => setShowInstallGuide(true)}
                className="w-full text-xs font-bold text-lime-400 hover:underline pt-1"
              >
                Como adicionar à tela inicial do celular?
              </button>
            </div>
          ) : (
            <div className="bg-[#111111] border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setAuthView('welcome')
                    setAuthMessage('')
                  }}
                  className="text-xs font-bold text-neutral-400 hover:text-white"
                >
                  ← Voltar
                </button>

                <div className="flex bg-[#050505] p-1 rounded-xl border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login')
                      setAuthMessage('')
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                      authMode === 'login' ? 'bg-lime-400 text-black' : 'text-neutral-400'
                    }`}
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register')
                      setAuthMessage('')
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                      authMode === 'register' ? 'bg-lime-400 text-black' : 'text-neutral-400'
                    }`}
                  >
                    Cadastrar
                  </button>
                </div>
              </div>

              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-2 bg-[#050505] p-1.5 rounded-2xl border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setRole('worker')}
                    className={`py-2.5 rounded-xl text-xs font-extrabold transition ${
                      role === 'worker' ? 'bg-lime-400 text-black' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Sou Trabalhador
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('company')}
                    className={`py-2.5 rounded-xl text-xs font-extrabold transition ${
                      role === 'company' ? 'bg-lime-400 text-black' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Sou Empresa
                  </button>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authMode === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">
                        {role === 'company' ? 'Nome da Empresa / Fantasia' : 'Seu Nome Completo'}
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={role === 'company' ? 'Ex: Pizzaria Central' : 'Ex: Lucas Almeida'}
                        className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                      />
                    </div>

                    {role === 'company' ? (
                      <>
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">CNPJ</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            value={cnpj}
                            onChange={(e) => setCnpj(formatCnpjMask(e.target.value))}
                            placeholder="00.000.000/0001-00"
                            className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Ramo / Setor</label>
                          <input
                            type="text"
                            value={sector}
                            onChange={(e) => setSector(e.target.value)}
                            placeholder="Ex: Alimentação, Eventos, Logística"
                            className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs text-neutral-400 mb-1">CPF</label>
                            <input
                              type="text"
                              inputMode="numeric"
                              required
                              value={cpf}
                              onChange={(e) => setCpf(formatCpfMask(e.target.value))}
                              placeholder="000.000.000-00"
                              className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-neutral-400 mb-1">Idade</label>
                            <select
                              value={age}
                              onChange={(e) => setAge(e.target.value)}
                              className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white"
                            >
                              {AGE_OPTIONS.map((num) => (
                                <option key={num} value={num}>{num} anos</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">WhatsApp</label>
                      <div className="flex gap-2">
                        <select
                          value={phoneDdd}
                          onChange={(e) => setPhoneDdd(e.target.value)}
                          className="w-24 bg-[#050505] border border-neutral-800 rounded-xl px-2 py-2.5 text-base text-white"
                        >
                          {BRAZIL_DDDS.map((d) => (
                            <option key={d} value={d}>DDD {d}</option>
                          ))}
                        </select>
                        <input
                          type="tel"
                          inputMode="numeric"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="99999-9999"
                          className="flex-1 bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1">CEP</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cep}
                          onChange={(e) => handleCepLookup(e.target.value)}
                          placeholder="74000-000"
                          className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1">Cidade</label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Ex: Goiânia"
                          className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1">Bairro</label>
                        <input
                          type="text"
                          value={neighborhood}
                          onChange={(e) => setNeighborhood(e.target.value)}
                          placeholder="Setor Bueno"
                          className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1">UF</label>
                        <input
                          type="text"
                          value={stateUf}
                          onChange={(e) => setStateUf(e.target.value)}
                          placeholder="GO"
                          className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">E-mail</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Senha</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                  />
                </div>

                {authMessage && (
                  <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-700/40 rounded-xl p-3">
                    {authMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-2xl transition"
                >
                  {authLoading
                    ? 'Aguarde...'
                    : authMode === 'login'
                      ? 'Entrar'
                      : 'Concluir Cadastro'}
                </button>
              </form>
            </div>
          )}

          {renderLegalFooter()}
        </div>

        {renderInstallGuideModal()}
        {renderLegalModal()}
      </div>
    )
  }

  const filteredListings = shifts.filter((item) => {
    const itemType = item.post_type || 'shift'
    return itemType === (isJobsTab ? 'job' : 'shift')
  })

  return (
    <div className="fixed inset-0 bg-[#050505] text-white flex flex-col overflow-hidden">
      <SplashScreen />

      {/* Cabeçalho fixo respeitando a área do relógio/notch do iPhone */}
      <header
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
        className="shrink-0 bg-[#050505] border-b border-neutral-900 z-20 px-4 pb-3"
      >
        <div className="max-w-4xl mx-auto flex justify-between items-center gap-2">
          <TurnLevelLogo size="md" />

          {isMasterTester && (
            <div className="flex items-center bg-[#111111] border border-lime-400/40 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => handleSwitchMasterRole('company')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition ${
                  activeRole === 'company'
                    ? 'bg-lime-400 text-black'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Teste Empresa
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMasterRole('worker')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition ${
                  activeRole === 'worker'
                    ? 'bg-lime-400 text-black'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Teste Trabalhador
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-white leading-tight">{profile?.full_name || fullName}</p>
              <p className="text-[11px] text-lime-400 font-medium">
                {myReputation.avg ? `★ ${myReputation.avg} • ` : ''}
                {activeRole === 'worker'
                  ? passActive
                    ? `Passe ativo até ${formatPassExpiration(profile?.pass_expires_at)} • `
                    : `Passe ${PASS_PRICE_LABEL}/7d • `
                  : ''}
                {profile?.city || city || 'Sem cidade'}
              </p>
            </div>
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Avatar"
                className="w-9 h-9 rounded-full object-cover border border-neutral-800"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-200 flex items-center justify-center font-extrabold text-xs">
                {(profile?.full_name || fullName || 'T')[0].toUpperCase()}
              </div>
            )}
            <button onClick={() => supabase.auth.signOut()} className="text-xs bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 px-3 py-1.5 rounded-xl transition">
              Sair
            </button>
          </div>
        </div>
      </header>

      {isMasterTester && (
        <div className="shrink-0 bg-lime-400/10 border-b border-lime-400/25 px-4 py-1.5 text-center text-[11px] font-bold text-lime-400">
          Conta Mestra Ativa • Visualizando como: {activeRole === 'company' ? 'EMPRESA' : 'TRABALHADOR'}
        </div>
      )}

      {/* Área central com rolagem independente (nunca empurra o topo para fora da tela) */}
      <main className="flex-1 overflow-y-auto overscroll-y-contain">
        <div className="max-w-4xl mx-auto p-4 pb-28 space-y-5">
          {loadingProfile ? (
            <p className="text-sm text-neutral-400 text-center py-10">Carregando dados...</p>
          ) : (
            <>
              {activeRole === 'worker' && activeTab !== 'profile' && (
                <div className="bg-[#111111] border border-lime-400/35 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate">
                      {passActive
                        ? `Passe ativo até ${formatPassExpiration(profile?.pass_expires_at)}`
                        : `Passe 7 Dias • ${PASS_PRICE_LABEL}`}
                    </p>
                    <p className="text-[11px] text-neutral-400 leading-snug">
                      {passActive
                        ? 'Candidaturas ilimitadas liberadas.'
                        : 'Candidaturas ilimitadas por 7 dias, sem renovação automática.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassModal(true)}
                    className="bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs px-3.5 py-2.5 rounded-xl transition shrink-0"
                  >
                    {passActive ? 'Detalhes' : `Ativar ${PASS_PRICE_LABEL}`}
                  </button>
                </div>
              )}

              {!pushEnabled && activeTab !== 'profile' && (
                <div className="bg-[#111111] border border-neutral-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white">
                      {activeRole === 'company'
                        ? 'Alertas de novos candidatos'
                        : 'Alertas de turnos na sua região'}
                    </p>
                    <p className="text-[11px] text-neutral-400 leading-snug">
                      {activeRole === 'company'
                        ? 'Receba avisos imediatos quando alguém se candidatar.'
                        : 'Receba avisos imediatos de novas vagas no raio de 20 km.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleActivatePushNotifications}
                    disabled={pushLoading}
                    className="bg-neutral-900 hover:bg-neutral-800 border border-lime-400/50 text-lime-400 font-extrabold text-xs px-3.5 py-2.5 rounded-xl transition shrink-0"
                  >
                    {pushLoading ? 'Ativando...' : 'Ativar'}
                  </button>
                </div>
              )}

              {(activeTab === 'shifts' || activeTab === 'jobs') && (
                <div className="space-y-5">
                  {activeRole === 'company' && (
                    <section className="bg-[#111111] border border-neutral-800 rounded-3xl p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-bold text-white">O que deseja publicar?</h2>
                          <p className="text-[11px] text-neutral-400">Escolha entre turno pontual ou vaga de trabalho</p>
                        </div>

                        <div className="grid grid-cols-2 bg-[#050505] p-1 rounded-2xl border border-neutral-800">
                          <button
                            type="button"
                            onClick={() => setPublishType('shift')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                              publishType === 'shift'
                                ? 'bg-lime-400 text-black'
                                : 'text-neutral-400 hover:text-white'
                            }`}
                          >
                            Contratar Turno
                          </button>
                          <button
                            type="button"
                            onClick={() => setPublishType('job')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                              publishType === 'job'
                                ? 'bg-lime-400 text-black'
                                : 'text-neutral-400 hover:text-white'
                            }`}
                          >
                            Publicar Vaga
                          </button>
                        </div>
                      </div>

                      <form onSubmit={handleCreateShift} className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">
                            {publishType === 'job' ? 'Cargo / Vaga Disponível' : 'Função / Cargo do Turno'}
                          </label>
                          <input
                            type="text"
                            required
                            placeholder={publishType === 'job' ? 'Ex: Atendente / Cozinheiro(a)' : 'Ex: Garçom / Entregador'}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Quantidade de Vagas</label>
                          <select value={vacancies} onChange={(e) => setVacancies(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white">
                            {[1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map((v) => <option key={v} value={v}>{v} {v === 1 ? 'vaga' : 'vagas'}</option>)}
                          </select>
                        </div>

                        {publishType === 'job' ? (
                          <>
                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Tipo de Contratação</label>
                              <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white">
                                <option value="CLT / Efetivo">CLT / Efetivo</option>
                                <option value="Temporário">Temporário</option>
                                <option value="Período de Experiência">Período de Experiência</option>
                                <option value="PJ / Prestador">PJ / Prestador</option>
                                <option value="A combinar">A combinar</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Escala de Trabalho</label>
                              <select value={workSchedule} onChange={(e) => setWorkSchedule(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white">
                                <option value="Segunda a Sexta">Segunda a Sexta</option>
                                <option value="Segunda a Sábado">Segunda a Sábado</option>
                                <option value="Escala 6x1">Escala 6x1</option>
                                <option value="Escala 5x2">Escala 5x2</option>
                                <option value="Escala 12x36">Escala 12x36</option>
                                <option value="Finais de Semana">Finais de Semana</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Horário de Trabalho</label>
                              <input
                                type="text"
                                inputMode="numeric"
                                required
                                placeholder="09:00 às 17:00"
                                value={shiftHours}
                                onChange={(e) => setShiftHours(formatShiftHoursMask(e.target.value))}
                                className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Salário / Remuneração (R$)</label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  required
                                  placeholder="2000 ou 2000,00"
                                  value={payRate}
                                  onChange={(e) => setPayRate(e.target.value)}
                                  className="flex-1 bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                                />
                                <select
                                  value={salaryPeriod}
                                  onChange={(e) => setSalaryPeriod(e.target.value)}
                                  className="w-28 bg-[#050505] border border-neutral-800 rounded-xl px-2 py-2.5 text-base font-bold text-white"
                                >
                                  <option value="/ mês">/ mês</option>
                                  <option value="/ quinzena">/ quinzena</option>
                                  <option value="/ semana">/ semana</option>
                                  <option value="/ dia">/ dia</option>
                                </select>
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Carga Horária</label>
                              <select value={workload} onChange={(e) => setWorkload(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white">
                                <option value="4 horas">4 horas</option>
                                <option value="6 horas">6 horas</option>
                                <option value="8 horas">8 horas</option>
                                <option value="10 horas">10 horas</option>
                                <option value="12 horas (Plantão)">12 horas (Plantão)</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Horário do Turno</label>
                              <input
                                type="text"
                                inputMode="numeric"
                                required
                                placeholder="18:00 às 00:00"
                                value={shiftHours}
                                onChange={(e) => setShiftHours(formatShiftHoursMask(e.target.value))}
                                className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Valor do Turno (R$)</label>
                              <input
                                type="text"
                                inputMode="decimal"
                                required
                                placeholder="120 ou 120,00"
                                value={payRate}
                                onChange={(e) => setPayRate(e.target.value)}
                                className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Data do Turno</label>
                              <input type="datetime-local" required value={shiftDate} onChange={(e) => setShiftDate(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                            </div>
                          </>
                        )}

                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Transporte</label>
                          <select value={transportInfo} onChange={(e) => setTransportInfo(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white">
                            <option value="Vale-transporte pago">Vale-transporte pago</option>
                            <option value="Ajuda de custo transporte">Ajuda de custo transporte</option>
                            <option value="Não fornece transporte">Não fornece transporte</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Alimentação</label>
                          <select value={mealInfo} onChange={(e) => setMealInfo(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white">
                            <option value="Alimentação no local">Alimentação no local</option>
                            <option value="Vale-refeição pago">Vale-refeição pago</option>
                            <option value="Não fornece alimentação">Não fornece alimentação</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs text-neutral-400 mb-1">Exigência de Veículo (Moto ou Carro)</label>
                          <select value={vehicleRequired} onChange={(e) => setVehicleRequired(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white">
                            <option value="Não exige veículo">Não exige veículo</option>
                            <option value="Moto própria obrigatória">Moto própria obrigatória</option>
                            <option value="Carro próprio obrigatório">Carro próprio obrigatório</option>
                            <option value="Moto ou Carro próprio">Moto ou Carro próprio</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Bairro / Setor</label>
                          <input type="text" required placeholder="Setor Bueno" value={shiftNeighborhood} onChange={(e) => setShiftNeighborhood(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>

                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Rua e Número</label>
                          <input type="text" required placeholder="Rua T-30, nº 120" value={shiftStreet} onChange={(e) => setShiftStreet(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs text-neutral-400 mb-1">
                            {publishType === 'job' ? 'Requisitos, Experiência e Benefícios da Vaga' : 'Exigências / Observações'}
                          </label>
                          <input
                            type="text"
                            required={publishType === 'job'}
                            placeholder={publishType === 'job' ? 'Ex: Experiência na função, ensino médio, disponibilidade...' : 'Calça preta, CNH em dia...'}
                            value={requirements}
                            onChange={(e) => setRequirements(e.target.value)}
                            className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                          />
                        </div>

                        <button type="submit" className="sm:col-span-2 bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-xl transition">
                          {publishType === 'job' ? '+ Publicar Vaga de Trabalho' : '+ Publicar Turno Agora'}
                        </button>
                      </form>
                    </section>
                  )}

                  <section className="bg-[#111111] border border-neutral-800 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex flex-wrap gap-2 items-center">
                      <div className="flex-1 min-w-[160px] flex items-center gap-2 bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2">
                        <span className="w-2 h-2 rounded-full bg-lime-400 shrink-0" />
                        <input
                          type="text"
                          value={cityFilter}
                          onChange={(e) => setCityFilter(e.target.value)}
                          placeholder={isJobsTab ? 'Filtrar vagas por cidade ou bairro...' : 'Filtrar turnos por cidade ou bairro...'}
                          className="w-full bg-transparent text-base text-white outline-none placeholder:text-neutral-500"
                        />
                      </div>
                      {!isJobsTab && (
                        <select
                          value={dayFilter}
                          onChange={(e) => {
                            setDayFilter(e.target.value)
                            fetchShifts(cityFilter, e.target.value)
                          }}
                          className="bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base font-bold text-white outline-none focus:border-lime-400"
                        >
                          {WEEK_DAYS.map((d) => (
                            <option key={d.value} value={d.value}>{d.label}</option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => fetchShifts(cityFilter, dayFilter)} className="flex-1 bg-lime-400 hover:bg-lime-300 text-black text-xs font-extrabold py-2.5 rounded-xl transition">
                        {isJobsTab ? 'Buscar Vagas' : 'Buscar Turnos'}
                      </button>
                      <button onClick={() => { setCityFilter(''); setDayFilter(''); fetchShifts('', '') }} className="bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-medium px-4 py-2.5 rounded-xl border border-neutral-800 transition">
                        Limpar
                      </button>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-white">
                        {isJobsTab ? 'Vagas de Trabalho Disponíveis' : 'Turnos Disponíveis'}
                      </h2>
                      <span className="text-xs font-bold bg-neutral-900 text-lime-400 border border-neutral-800 px-2.5 py-1 rounded-full">
                        {filteredListings.length} {filteredListings.length === 1 ? 'opção' : 'opções'}
                      </span>
                    </div>

                    {loadingShifts ? (
                      <p className="text-sm text-neutral-400">
                        {isJobsTab ? 'Procurando vagas...' : 'Procurando turnos...'}
                      </p>
                    ) : filteredListings.length === 0 ? (
                      <div className="bg-[#111111] border border-dashed border-neutral-800 rounded-3xl p-8 text-center">
                        <p className="text-sm text-neutral-400">
                          {isJobsTab
                            ? 'Nenhuma vaga de contratação encontrada com esses filtros.'
                            : 'Nenhum turno encontrado com esses filtros.'}
                        </p>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {filteredListings.map((shift) => {
                          const applied = applications.some((a) => a.shift_id === shift.id)
                          const compRep = getReputationStats(shift.company?.id)
                          const hasVehicleReq = shift.vehicle_required && shift.vehicle_required !== 'Não exige veículo'
                          const itemIsJob = (shift.post_type || 'shift') === 'job'

                          return (
                            <div
                              key={shift.id}
                              onClick={() => setSelectedShiftModal(shift)}
                              className="bg-white text-black hover:scale-[1.01] cursor-pointer rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-xl transition-all"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                                    {itemIsJob
                                      ? `${shift.employment_type || 'Contratação'} • ${shift.work_schedule || shift.workload || 'Escala a combinar'}`
                                      : `${new Date(shift.shift_date).toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase()} • ${shift.workload || '6 horas'}`}
                                  </span>
                                  {hasVehicleReq && (
                                    <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full">
                                      {shift.vehicle_required}
                                    </span>
                                  )}
                                </div>

                                <h3 className="font-extrabold text-black text-xl leading-tight">{shift.title}</h3>

                                <div className="mt-1.5 flex items-baseline gap-1">
                                  <span className="text-2xl font-black text-[#4d7c0f] tracking-tight">
                                    R$ {formatCurrencyBRL(shift.pay_rate)}
                                  </span>
                                  <span className="text-xs font-semibold text-neutral-500">
                                    {itemIsJob ? (shift.salary_period || '/ mês') : '/ turno'}
                                  </span>
                                </div>

                                <div className="mt-4 pt-3 border-t border-neutral-200 space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      {shift.company?.avatar_url ? (
                                        <img src={shift.company.avatar_url} alt="Logo" className="w-6 h-6 rounded-full object-cover border border-neutral-300" />
                                      ) : (
                                        <div className="w-6 h-6 rounded-full bg-black text-lime-400 flex items-center justify-center text-[10px] font-bold">
                                          {(shift.company?.full_name || 'E')[0]}
                                        </div>
                                      )}
                                      <p className="text-xs font-bold text-neutral-800">{shift.company?.full_name || 'Empresa'}</p>
                                    </div>
                                    <span className="text-[11px] font-extrabold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-full">
                                      {compRep.avg ? `★ ${compRep.avg} (${compRep.count})` : 'Recém-chegada'}
                                    </span>
                                  </div>
                                  <p className="text-xs text-neutral-600 font-medium">Local: {shift.location}</p>
                                  {itemIsJob ? (
                                    <p className="text-xs text-neutral-500">
                                      Horário: {shift.shift_hours || 'A combinar'} • {shift.vacancies || 1} {Number(shift.vacancies || 1) === 1 ? 'vaga' : 'vagas'}
                                    </p>
                                  ) : (
                                    <p className="text-xs text-neutral-500">
                                      Data: {new Date(shift.shift_date).toLocaleDateString('pt-BR')} {shift.shift_hours ? `• ${shift.shift_hours}` : ''} • {shift.vacancies || 1} {Number(shift.vacancies || 1) === 1 ? 'vaga' : 'vagas'}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="pt-1 space-y-2" onClick={(e) => e.stopPropagation()}>
                                {activeRole === 'worker' ? (
                                  applied ? (
                                    <div className="w-full text-center text-xs font-extrabold bg-black text-lime-400 py-3 rounded-2xl">
                                      Candidatura Enviada ✓
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => handleApply(shift.id)}
                                      className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-2xl transition"
                                    >
                                      {itemIsJob ? 'Candidatar-se à Vaga' : 'Candidatar-se'}
                                    </button>
                                  )
                                ) : shift.company_id === session.user.id ? (
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEditShift(shift)}
                                      className="flex-1 bg-black hover:bg-neutral-800 text-lime-400 text-xs font-extrabold py-2.5 rounded-2xl transition"
                                    >
                                      Editar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteShift(shift.id)}
                                      className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-extrabold py-2.5 rounded-2xl transition"
                                    >
                                      Excluir
                                    </button>
                                  </div>
                                ) : (
                                  <div className="w-full text-center text-xs font-bold bg-black text-white py-2.5 rounded-2xl">
                                    Status: Aberto
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {activeTab === 'applications' && (
                <section className="space-y-4">
                  <h2 className="text-lg font-bold text-white">
                    {activeRole === 'company' ? 'Candidatos & Turnos Ativos' : 'Minhas Candidaturas'}
                  </h2>
                  {applications.length === 0 ? (
                    <div className="bg-[#111111] border border-dashed border-neutral-800 rounded-3xl p-8 text-center">
                      <p className="text-sm text-neutral-400">Nenhum registro no momento.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {applications.map((app) => {
                        const isAccepted = app.status === 'accepted'
                        const isCompany = activeRole === 'company'
                        const companyPhone = app.shift?.company?.phone_ddd && app.shift?.company?.phone ? `55${app.shift.company.phone_ddd}${app.shift.company.phone.replace(/\D/g, '')}` : ''
                        const workerPhone = app.worker?.phone_ddd && app.worker?.phone ? `55${app.worker.phone_ddd}${app.worker.phone.replace(/\D/g, '')}` : ''
                        const workerRep = app.worker ? getReputationStats(app.worker.id) : { avg: null, count: 0 }
                        const alreadyReviewed = allReviews.some((r) => r.application_id === app.id && r.reviewer_id === session.user.id)
                        const appIsJob = (app.shift?.post_type || 'shift') === 'job'

                        return (
                          <div
                            key={app.id}
                            onClick={() => {
                              if (isCompany && app.worker) {
                                setSelectedWorkerModal(app)
                              }
                            }}
                            className={`bg-white text-black rounded-3xl p-5 space-y-3 shadow-lg ${isCompany ? 'cursor-pointer hover:scale-[1.01] transition' : ''}`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <span className="text-xs font-extrabold text-[#4d7c0f] uppercase tracking-wide">
                                  {appIsJob ? 'VAGA • ' : 'TURNO • '}
                                  {app.shift?.title} • R$ {formatCurrencyBRL(app.shift?.pay_rate || 0)}
                                </span>
                                {isCompany ? (
                                  <div className="flex items-center gap-3 mt-2.5">
                                    {app.worker?.avatar_url ? (
                                      <img src={app.worker.avatar_url} alt="Foto" className="w-12 h-12 rounded-full object-cover border-2 border-black" />
                                    ) : (
                                      <div className="w-12 h-12 rounded-full bg-black text-lime-400 flex items-center justify-center text-sm font-extrabold">
                                        {(app.worker?.full_name || 'T')[0]}
                                      </div>
                                    )}
                                    <div>
                                      <h3 className="font-extrabold text-black text-base">
                                        {app.worker?.full_name} {app.worker?.age ? `(${app.worker.age} anos)` : ''}
                                      </h3>
                                      <p className="text-xs font-extrabold text-amber-600">
                                        {workerRep.avg ? `★ ${workerRep.avg} (${workerRep.count} avaliações)` : 'Novo no TurnLevel'}
                                      </p>
                                      <p className="text-xs text-neutral-600 font-medium">{app.worker?.neighborhood}, {app.worker?.city}</p>
                                      <p className="text-[11px] text-neutral-500 underline mt-0.5">Toque para ver histórico e ficha</p>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="mt-1.5">
                                    <h3 className="font-extrabold text-black text-base">{app.shift?.company?.full_name}</h3>
                                    <p className="text-xs text-neutral-600 font-medium">{app.shift?.location}</p>
                                  </div>
                                )}
                              </div>

                              <span className={`text-xs px-3 py-1 rounded-full font-extrabold shrink-0 ${isAccepted ? 'bg-black text-lime-400' : app.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-neutral-200 text-neutral-800'}`}>
                                {isAccepted ? 'Aceito ✓' : app.status === 'rejected' ? 'Recusado' : 'Pendente'}
                              </span>
                            </div>

                            {isAccepted && (
                              <div className="pt-2 space-y-2 border-t border-neutral-200" onClick={(e) => e.stopPropagation()}>
                                {isCompany && workerPhone ? (
                                  <a
                                    href={`https://wa.me/${workerPhone}?text=Olá%20${encodeURIComponent(app.worker?.full_name || '')},%20sua%20candidatura%20para%20${encodeURIComponent(app.shift?.title || '')}%20foi%20aceita%20no%20TurnLevel.%20Vamos%20alinhar%20os%20detalhes?`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 w-full bg-lime-400 hover:bg-lime-300 text-black text-xs font-extrabold py-3 rounded-2xl transition"
                                  >
                                    Chamar Trabalhador no WhatsApp
                                  </a>
                                ) : !isCompany && companyPhone ? (
                                  <a
                                    href={`https://wa.me/${companyPhone}?text=Olá,%20fui%20aceito(a)%20para%20${encodeURIComponent(app.shift?.title || '')}%20pela%20empresa%20${encodeURIComponent(app.shift?.company?.full_name || '')}%20no%20TurnLevel.`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 w-full bg-lime-400 hover:bg-lime-300 text-black text-xs font-extrabold py-3 rounded-2xl transition"
                                  >
                                    Falar com a Empresa no WhatsApp
                                  </a>
                                ) : null}

                                {alreadyReviewed ? (
                                  <div className="w-full text-center text-xs font-bold bg-neutral-100 text-neutral-700 py-2.5 rounded-2xl">
                                    ✓ Confirmado e avaliação enviada
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <button
                                      onClick={() => handleConfirmShiftEndAndOpenReview(app)}
                                      className="w-full bg-black hover:bg-neutral-800 text-lime-400 text-xs font-extrabold py-3 rounded-2xl transition"
                                    >
                                      ★ Confirmar e Avaliar
                                    </button>
                                    {(isCompany ? workerPhone : companyPhone) && (
                                      <a
                                        href={`https://wa.me/${isCompany ? workerPhone : companyPhone}?text=${encodeURIComponent(
                                          isCompany
                                            ? `Olá ${app.worker?.full_name || ''}! Confirmamos sua participação em ${app.shift?.title || ''} pelo TurnLevel. Acesse o app para deixar sua avaliação.`
                                            : `Olá ${app.shift?.company?.full_name || ''}! Já confirmei no app TurnLevel referente a ${app.shift?.title || ''}.`
                                        )}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-1.5 w-full bg-neutral-200 hover:bg-neutral-300 text-black text-xs font-bold py-3 rounded-2xl transition"
                                      >
                                        Notificar no WhatsApp
                                      </a>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {isCompany && app.status === 'pending' && (
                              <div className="flex gap-2 pt-2 border-t border-neutral-200" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => handleApplicationStatus(app.id, app.shift.id, 'accepted')} className="flex-1 bg-lime-400 hover:bg-lime-300 text-black text-xs font-extrabold py-3 rounded-2xl">
                                  Aceitar ✓
                                </button>
                                <button onClick={() => handleApplicationStatus(app.id, app.shift.id, 'rejected')} className="flex-1 bg-neutral-200 hover:bg-red-100 hover:text-red-700 text-neutral-700 text-xs font-bold py-3 rounded-2xl">
                                  Recusar
                                </button>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>
              )}

              {activeTab === 'profile' && (
                <div className="space-y-5">
                  {activeRole === 'worker' && (
                    <section className="bg-[#111111] border border-lime-400/40 rounded-3xl p-5 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider bg-lime-400 text-black px-2.5 py-0.5 rounded-full">
                          Passe 7 Dias • {PASS_PRICE_LABEL}
                        </span>
                        <h2 className="text-sm font-bold text-white mt-1.5">
                          {passActive
                            ? `Ativo até ${formatPassExpiration(profile?.pass_expires_at)}`
                            : 'Passe de candidaturas ilimitadas'}
                        </h2>
                        <p className="text-xs text-neutral-400">
                          {passActive
                            ? 'Você pode se candidatar livremente até o vencimento.'
                            : 'Pagamento único para 7 dias de acesso, sem renovação automática.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPassModal(true)}
                        className="bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs px-3.5 py-2.5 rounded-xl transition shrink-0"
                      >
                        {passActive ? 'Gerenciar' : `Ativar ${PASS_PRICE_LABEL}`}
                      </button>
                    </section>
                  )}

                  <section className="bg-[#111111] border border-neutral-800 rounded-3xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-white">Meu Histórico & Avaliações</h2>
                      <span className="text-xs font-extrabold bg-lime-400 text-black px-3 py-1 rounded-full">
                        {myReputation.avg ? `★ ${myReputation.avg}` : 'Sem notas'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[#050505] border border-neutral-800 p-3.5 rounded-2xl">
                        <span className="text-[11px] text-neutral-400 block">Concluídos</span>
                        <span className="text-xl font-black text-white">{Math.max(myCompletedCount, myReputation.count)}</span>
                      </div>
                      <div className="bg-[#050505] border border-neutral-800 p-3.5 rounded-2xl">
                        <span className="text-[11px] text-neutral-400 block">Avaliações Recebidas</span>
                        <span className="text-xl font-black text-lime-400">{myReputation.count}</span>
                      </div>
                    </div>

                    {myReputation.reviews.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <p className="text-xs text-neutral-400 font-semibold">Últimos comentários recebidos:</p>
                        {myReputation.reviews.slice(0, 3).map((rev) => (
                          <div key={rev.id} className="bg-[#050505] border border-neutral-800/80 p-3 rounded-2xl text-xs space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-white">{rev.reviewer?.full_name || 'Usuário'}</span>
                              <span className="text-lime-400 font-extrabold">{'★'.repeat(rev.rating)}</span>
                            </div>
                            {rev.comment && <p className="text-neutral-400">"{rev.comment}"</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="bg-[#111111] border border-neutral-800 rounded-3xl p-5 space-y-5">
                    <h2 className="text-lg font-bold text-white">Meus Dados Cadastrais</h2>
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      <div className="flex items-center gap-4 bg-[#050505] p-4 rounded-2xl border border-neutral-800">
                        <div className="relative group cursor-pointer">
                          {avatarPreview ? (
                            <img src={avatarPreview} alt="Avatar" className="w-16 h-16 rounded-full object-cover border border-neutral-800" />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center text-xs text-neutral-400 border border-neutral-700 font-bold">Foto</div>
                          )}
                          <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer text-[10px] text-lime-400 font-extrabold text-center px-1">
                            Alterar
                            <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f){ setAvatarFile(f); setAvatarPreview(URL.createObjectURL(f)); } }} className="hidden" />
                          </label>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-white mb-0.5">Foto de Perfil / Logotipo</p>
                          <label className="inline-block text-xs font-extrabold text-lime-400 cursor-pointer hover:underline">
                            Toque aqui para alterar imagem...
                            <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f){ setAvatarFile(f); setAvatarPreview(URL.createObjectURL(f)); } }} className="hidden" />
                          </label>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Nome</label>
                          <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Telefone</label>
                          <div className="flex gap-2">
                            <select value={phoneDdd} onChange={(e) => setPhoneDdd(e.target.value)} className="w-28 bg-[#050505] border border-neutral-800 rounded-xl px-2 py-2.5 text-base text-white">
                              {BRAZIL_DDDS.map((d) => <option key={d} value={d}>DDD {d}</option>)}
                            </select>
                            <input type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} className="flex-1 bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                          </div>
                        </div>
                        {activeRole === 'company' ? (
                          <>
                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">CNPJ Válido</label>
                              <input type="text" inputMode="numeric" value={cnpj} onChange={(e) => setCnpj(formatCnpjMask(e.target.value))} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                            </div>
                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Setor</label>
                              <input type="text" value={sector} onChange={(e) => setSector(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-xs text-neutral-400 mb-1">Sobre a empresa</label>
                              <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">CPF</label>
                              <input type="text" inputMode="numeric" value={cpf} onChange={(e) => setCpf(formatCpfMask(e.target.value))} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                            </div>
                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">Idade</label>
                              <select value={age} onChange={(e) => setAge(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-2 py-2.5 text-base text-white">
                                {AGE_OPTIONS.map((num) => <option key={num} value={num}>{num} anos</option>)}
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-xs text-neutral-400 mb-1">Distância máxima</label>
                              <select value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white">
                                <option value="Até 5 km (Mesmo bairro)">Até 5 km (Mesmo bairro)</option>
                                <option value="Até 10 km">Até 10 km</option>
                                <option value="Até 20 km">Até 20 km</option>
                                <option value="Toda a cidade">Toda a cidade</option>
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-xs text-neutral-400 mb-1.5">Habilidades</label>
                              <div className="flex flex-wrap gap-1.5 mb-2">
                                {SKILL_OPTIONS.map((skill) => {
                                  const active = selectedSkills.includes(skill)
                                  return (
                                    <button type="button" key={skill} onClick={() => toggleSkill(skill)} className={`text-[11px] px-2.5 py-1 rounded-full border transition ${active ? 'bg-lime-400 border-lime-400 text-black font-bold' : 'bg-[#050505] border-neutral-800 text-neutral-400'}`}>
                                      {active ? '✓ ' : '+ '}{skill}
                                    </button>
                                  )
                                })}
                              </div>
                              <input type="text" placeholder="Outras..." value={customSkill} onChange={(e) => setCustomSkill(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                            </div>
                          </>
                        )}

                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">CEP</label>
                          <input type="text" inputMode="numeric" value={cep} onChange={(e) => handleCepLookup(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Estado (UF)</label>
                          <input type="text" value={stateUf} onChange={(e) => setStateUf(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Cidade</label>
                          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Bairro</label>
                          <input type="text" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-neutral-400 mb-1">Endereço</label>
                          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white" />
                        </div>
                      </div>

                      <button type="submit" disabled={authLoading} className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-xl transition">
                        {authLoading ? 'Salvando...' : 'Salvar Alterações'}
                      </button>
                    </form>
                  </section>

                  <section className="bg-[#111111] border border-neutral-800 rounded-3xl p-5 space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                      Preferências do Aplicativo
                    </h3>
                    <div className="flex items-center justify-between gap-3 py-1">
                      <div>
                        <p className="text-xs font-bold text-white">Atalho na Tela Inicial</p>
                        <p className="text-[11px] text-neutral-400">Fixe o TurnLevel na tela do celular</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowInstallGuide(true)}
                        className="bg-neutral-900 hover:bg-neutral-800 text-lime-400 border border-neutral-700 font-bold text-xs px-3 py-2 rounded-xl transition shrink-0"
                      >
                        Ver Guia
                      </button>
                    </div>

                    {!pushEnabled && (
                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-neutral-800/80">
                        <div>
                          <p className="text-xs font-bold text-white">Notificações Push</p>
                          <p className="text-[11px] text-neutral-400">
                            {activeRole === 'company'
                              ? 'Alertas instantâneos de novos candidatos'
                              : 'Alertas de turnos no raio de 20 km'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleActivatePushNotifications}
                          disabled={pushLoading}
                          className="bg-neutral-900 hover:bg-neutral-800 text-lime-400 border border-neutral-700 font-bold text-xs px-3 py-2 rounded-xl transition shrink-0"
                        >
                          {pushLoading ? 'Ativando...' : 'Ativar'}
                        </button>
                      </div>
                    )}
                  </section>

                  {renderLegalFooter()}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {selectedShiftModal && (() => {
        const compRep = getReputationStats(selectedShiftModal.company?.id)
        const modalIsJob = (selectedShiftModal.post_type || 'shift') === 'job'
        return (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4" onClick={() => setSelectedShiftModal(null)}>
            <div className="bg-white text-black rounded-3xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  {selectedShiftModal.company?.avatar_url ? (
                    <img src={selectedShiftModal.company.avatar_url} alt="Empresa" className="w-12 h-12 rounded-full object-cover border-2 border-black" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-black text-lime-400 flex items-center justify-center font-extrabold">
                      {(selectedShiftModal.company?.full_name || 'E')[0]}
                    </div>
                  )}
                  <div>
                    <h3 className="font-extrabold text-black text-base">{selectedShiftModal.company?.full_name || 'Empresa'}</h3>
                    <p className="text-xs font-extrabold text-amber-600">
                      {compRep.avg ? `★ ${compRep.avg} • ${compRep.count} avaliações` : 'Empresa verificada'}
                    </p>
                    <p className="text-xs text-neutral-500">CNPJ: {maskDocument(selectedShiftModal.company?.cnpj, 'cnpj')}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedShiftModal(null)} className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-black font-bold flex items-center justify-center">✕</button>
              </div>

              {selectedShiftModal.company?.bio && (
                <div className="bg-neutral-100 p-3.5 rounded-2xl">
                  <p className="text-[11px] text-neutral-500 font-bold uppercase mb-1">Sobre a empresa</p>
                  <p className="text-xs text-neutral-800">{selectedShiftModal.company.bio}</p>
                </div>
              )}

              {compRep.reviews.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl space-y-1.5">
                  <p className="text-[11px] font-extrabold text-amber-900 uppercase">Avaliações de Trabalhadores</p>
                  {compRep.reviews.slice(0, 2).map((rev) => (
                    <div key={rev.id} className="text-xs text-neutral-800">
                      <span className="font-bold text-amber-700">{'★'.repeat(rev.rating)}:</span> "{rev.comment || 'Ótima empresa para trabalhar.'}"
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 border-t border-neutral-200 pt-3">
                <div className="flex justify-between items-center gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider bg-black text-lime-400 px-2 py-0.5 rounded-full">
                      {modalIsJob ? 'Vaga de Trabalho' : 'Turno Pontual'}
                    </span>
                    <h4 className="font-extrabold text-black text-lg mt-1">{selectedShiftModal.title}</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[#4d7c0f] font-black text-xl block">
                      R$ {formatCurrencyBRL(selectedShiftModal.pay_rate)}
                    </span>
                    <span className="text-[11px] text-neutral-500 font-bold">
                      {modalIsJob ? (selectedShiftModal.salary_period || '/ mês') : '/ turno'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="bg-neutral-100 p-3 rounded-2xl">
                    <span className="text-neutral-500 block">Vagas</span>
                    <span className="text-black font-bold">{selectedShiftModal.vacancies || 1}</span>
                  </div>
                  <div className="bg-neutral-100 p-3 rounded-2xl">
                    <span className="text-neutral-500 block">{modalIsJob ? 'Contratação' : 'Carga Horária'}</span>
                    <span className="text-black font-bold">
                      {modalIsJob ? (selectedShiftModal.employment_type || 'A combinar') : (selectedShiftModal.workload || 'A combinar')}
                    </span>
                  </div>
                  {modalIsJob && (
                    <div className="col-span-2 bg-neutral-100 p-3 rounded-2xl">
                      <span className="text-neutral-500 block">Escala</span>
                      <span className="text-black font-bold">{selectedShiftModal.work_schedule || selectedShiftModal.workload || 'A combinar'}</span>
                    </div>
                  )}
                  <div className="bg-neutral-100 p-3 rounded-2xl">
                    <span className="text-neutral-500 block">Transporte</span>
                    <span className="text-black font-bold">{selectedShiftModal.transport_info || 'Não informado'}</span>
                  </div>
                  <div className="bg-neutral-100 p-3 rounded-2xl">
                    <span className="text-neutral-500 block">Alimentação</span>
                    <span className="text-black font-bold">{selectedShiftModal.meal_info || 'Não informado'}</span>
                  </div>
                  <div className="col-span-2 bg-neutral-100 p-3 rounded-2xl">
                    <span className="text-neutral-500 block">Veículo</span>
                    <span className="text-black font-bold">{selectedShiftModal.vehicle_required || 'Não exige veículo'}</span>
                  </div>
                </div>

                <div className="bg-neutral-100 p-3.5 rounded-2xl text-xs space-y-1.5">
                  {modalIsJob ? (
                    <p className="text-neutral-800"><strong>Horário:</strong> {selectedShiftModal.shift_hours || 'A combinar'}</p>
                  ) : (
                    <p className="text-neutral-800"><strong>Data:</strong> {new Date(selectedShiftModal.shift_date).toLocaleDateString('pt-BR')} {selectedShiftModal.shift_hours ? `(${selectedShiftModal.shift_hours})` : ''}</p>
                  )}
                  <p className="text-neutral-800"><strong>Local:</strong> {selectedShiftModal.shift_street ? `${selectedShiftModal.shift_street}, ` : ''}{selectedShiftModal.location}</p>
                  {selectedShiftModal.requirements && (
                    <p className="text-neutral-800 pt-1">
                      <strong>{modalIsJob ? 'Requisitos da vaga:' : 'Exigências:'}</strong> {selectedShiftModal.requirements}
                    </p>
                  )}
                </div>
              </div>

              {activeRole === 'worker' && selectedShiftModal.status === 'open' && (
                <div className="pt-2">
                  {applications.some((a) => a.shift_id === selectedShiftModal.id) ? (
                    <div className="w-full text-center py-3.5 rounded-2xl bg-black text-lime-400 text-xs font-extrabold">
                      Você já se candidatou ✓
                    </div>
                  ) : (
                    <button onClick={() => handleApply(selectedShiftModal.id)} className="w-full bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-2xl transition shadow-md">
                      {modalIsJob ? 'Candidatar-se à Vaga' : 'Confirmar Candidatura'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {selectedWorkerModal && selectedWorkerModal.worker && (() => {
        const wRep = getReputationStats(selectedWorkerModal.worker.id)
        return (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4" onClick={() => setSelectedWorkerModal(null)}>
            <div className="bg-white text-black rounded-3xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  {selectedWorkerModal.worker.avatar_url ? (
                    <img src={selectedWorkerModal.worker.avatar_url} alt="Candidato" className="w-14 h-14 rounded-full object-cover border-2 border-black" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-black text-lime-400 flex items-center justify-center font-extrabold text-lg">
                      {(selectedWorkerModal.worker.full_name || 'T')[0]}
                    </div>
                  )}
                  <div>
                    <h3 className="font-extrabold text-black text-base">{selectedWorkerModal.worker.full_name}</h3>
                    <p className="text-xs font-extrabold text-amber-600">
                      {wRep.avg ? `★ ${wRep.avg} • ${wRep.count} avaliações` : 'Primeiro registro na plataforma'}
                    </p>
                    <p className="text-xs text-neutral-600 font-medium">
                      {selectedWorkerModal.worker.age ? `${selectedWorkerModal.worker.age} anos` : ''} • {selectedWorkerModal.worker.city}/{selectedWorkerModal.worker.state}
                    </p>
                  </div>
                </div>
                <button onClick={() => setSelectedWorkerModal(null)} className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-black font-bold flex items-center justify-center">✕</button>
              </div>

              <div className="space-y-2 text-xs bg-neutral-100 p-4 rounded-2xl">
                <p className="text-neutral-800"><strong>CPF:</strong> {maskDocument(selectedWorkerModal.worker.cpf, 'cpf')}</p>
                <p className="text-neutral-800"><strong>WhatsApp:</strong> ({selectedWorkerModal.worker.phone_ddd || '62'}) {selectedWorkerModal.worker.phone}</p>
                <p className="text-neutral-800"><strong>Bairro:</strong> {selectedWorkerModal.worker.neighborhood} - {selectedWorkerModal.worker.address}</p>
                <p className="text-neutral-800"><strong>Raio:</strong> {selectedWorkerModal.worker.max_distance || 'Não informado'}</p>
                <p className="text-neutral-800"><strong>Habilidades:</strong> {selectedWorkerModal.worker.skills || 'Não especificadas'}</p>
              </div>

              {wRep.reviews.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl space-y-1.5">
                  <p className="text-[11px] font-extrabold text-amber-900 uppercase">Histórico de Avaliações</p>
                  {wRep.reviews.slice(0, 3).map((rev) => (
                    <div key={rev.id} className="text-xs text-neutral-800">
                      <span className="font-bold text-amber-700">{'★'.repeat(rev.rating)}</span> ({rev.reviewer?.full_name || 'Empresa'}): "{rev.comment || 'Excelente profissional.'}"
                    </div>
                  ))}
                </div>
              )}

              {selectedWorkerModal.status === 'pending' && (
                <div className="flex gap-2 pt-2">
                  <button onClick={() => handleApplicationStatus(selectedWorkerModal.id, selectedWorkerModal.shift.id, 'accepted')} className="flex-1 bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm py-3.5 rounded-2xl">
                    Aceitar Candidato ✓
                  </button>
                  <button onClick={() => handleApplicationStatus(selectedWorkerModal.id, selectedWorkerModal.shift.id, 'rejected')} className="flex-1 bg-neutral-200 hover:bg-red-100 hover:text-red-700 text-neutral-700 text-xs font-bold py-3.5 rounded-2xl">
                    Recusar
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {editingShift && (() => {
        const editIsJob = editingShift.post_type === 'job'
        return (
          <div
            className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4"
            onClick={() => setEditingShift(null)}
          >
            <div
              className="bg-[#111111] border border-neutral-800 text-white rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
                <h3 className="font-extrabold text-white text-base">
                  {editIsJob ? 'Editar Vaga de Trabalho' : 'Editar Turno'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingShift(null)}
                  className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveEditShift} className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Função / Cargo</label>
                  <input
                    type="text"
                    required
                    value={editingShift.title}
                    onChange={(e) => setEditingShift({ ...editingShift, title: e.target.value })}
                    className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Vagas</label>
                  <select
                    value={editingShift.vacancies}
                    onChange={(e) => setEditingShift({ ...editingShift, vacancies: e.target.value })}
                    className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map((v) => (
                      <option key={v} value={v}>{v} vagas</option>
                    ))}
                  </select>
                </div>

                {editIsJob ? (
                  <>
                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Tipo de Contratação</label>
                      <select
                        value={editingShift.employment_type}
                        onChange={(e) => setEditingShift({ ...editingShift, employment_type: e.target.value })}
                        className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white"
                      >
                        <option value="CLT / Efetivo">CLT / Efetivo</option>
                        <option value="Temporário">Temporário</option>
                        <option value="Período de Experiência">Período de Experiência</option>
                        <option value="PJ / Prestador">PJ / Prestador</option>
                        <option value="A combinar">A combinar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Escala de Trabalho</label>
                      <select
                        value={editingShift.work_schedule}
                        onChange={(e) => setEditingShift({ ...editingShift, work_schedule: e.target.value })}
                        className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white"
                      >
                        <option value="Segunda a Sexta">Segunda a Sexta</option>
                        <option value="Segunda a Sábado">Segunda a Sábado</option>
                        <option value="Escala 6x1">Escala 6x1</option>
                        <option value="Escala 5x2">Escala 5x2</option>
                        <option value="Escala 12x36">Escala 12x36</option>
                        <option value="Finais de Semana">Finais de Semana</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Horário</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={editingShift.shift_hours}
                        onChange={(e) =>
                          setEditingShift({
                            ...editingShift,
                            shift_hours: formatShiftHoursMask(e.target.value)
                          })
                        }
                        className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Salário (R$)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="decimal"
                          required
                          placeholder="2000 ou 2000,00"
                          value={editingShift.pay_rate}
                          onChange={(e) => setEditingShift({ ...editingShift, pay_rate: e.target.value })}
                          className="flex-1 bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                        />
                        <select
                          value={editingShift.salary_period}
                          onChange={(e) => setEditingShift({ ...editingShift, salary_period: e.target.value })}
                          className="w-28 bg-[#050505] border border-neutral-800 rounded-xl px-2 py-2.5 text-base font-bold text-white"
                        >
                          <option value="/ mês">/ mês</option>
                          <option value="/ quinzena">/ quinzena</option>
                          <option value="/ semana">/ semana</option>
                          <option value="/ dia">/ dia</option>
                        </select>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Carga Horária</label>
                      <select
                        value={editingShift.workload}
                        onChange={(e) => setEditingShift({ ...editingShift, workload: e.target.value })}
                        className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white"
                      >
                        <option value="4 horas">4 horas</option>
                        <option value="6 horas">6 horas</option>
                        <option value="8 horas">8 horas</option>
                        <option value="10 horas">10 horas</option>
                        <option value="12 horas (Plantão)">12 horas (Plantão)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Horário</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={editingShift.shift_hours}
                        onChange={(e) =>
                          setEditingShift({
                            ...editingShift,
                            shift_hours: formatShiftHoursMask(e.target.value)
                          })
                        }
                        className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Valor (R$)</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        required
                        placeholder="120 ou 120,00"
                        value={editingShift.pay_rate}
                        onChange={(e) => setEditingShift({ ...editingShift, pay_rate: e.target.value })}
                        className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Data</label>
                      <input
                        type="datetime-local"
                        required
                        value={editingShift.shift_date}
                        onChange={(e) => setEditingShift({ ...editingShift, shift_date: e.target.value })}
                        className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Status</label>
                  <select
                    value={editingShift.status}
                    onChange={(e) => setEditingShift({ ...editingShift, status: e.target.value })}
                    className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white"
                  >
                    <option value="open">Aberto</option>
                    <option value="filled">Preenchido</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Exigência de Veículo</label>
                  <select
                    value={editingShift.vehicle_required}
                    onChange={(e) => setEditingShift({ ...editingShift, vehicle_required: e.target.value })}
                    className="w-full bg-[#050505] border border-neutral-800 rounded-xl px-3 py-2.5 text-base text-white"
                  >
                    <option value="Não exige veículo">Não exige veículo</option>
                    <option value="Moto própria obrigatória">Moto própria obrigatória</option>
                    <option value="Carro próprio obrigatório">Carro próprio obrigatório</option>
                    <option value="Moto ou Carro próprio">Moto ou Carro próprio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Bairro / Setor</label>
                  <input
                    type="text"
                    required
                    value={editingShift.shift_neighborhood}
                    onChange={(e) => setEditingShift({ ...editingShift, shift_neighborhood: e.target.value })}
                    className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Rua e Número</label>
                  <input
                    type="text"
                    required
                    value={editingShift.shift_street}
                    onChange={(e) => setEditingShift({ ...editingShift, shift_street: e.target.value })}
                    className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-neutral-400 mb-1">Requisitos / Observações</label>
                  <input
                    type="text"
                    value={editingShift.requirements}
                    onChange={(e) => setEditingShift({ ...editingShift, requirements: e.target.value })}
                    className="w-full bg-[#050505] border border-neutral-800 focus:border-lime-400 outline-none rounded-xl px-3 py-2.5 text-base text-white"
                  />
                </div>

                <div className="sm:col-span-2 flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingShift(null)}
                    className="w-1/3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-xs py-3 rounded-xl transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="w-2/3 bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs py-3 rounded-xl transition"
                  >
                    {savingEdit ? 'Salvando...' : 'Salvar Alterações ✓'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      })()}

      {reviewModalApp && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4" onClick={() => setReviewModalApp(null)}>
          <div className="bg-white text-black rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-black text-lg">Avaliar Experiência</h3>
              <button onClick={() => setReviewModalApp(null)} className="w-8 h-8 rounded-full bg-neutral-100 text-black font-bold flex items-center justify-center">✕</button>
            </div>
            <p className="text-xs text-neutral-600">
              Referência: <strong>{reviewModalApp.shift?.title}</strong>. Sua avaliação aparece no histórico público e ajuda a manter a qualidade do TurnLevel.
            </p>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-2">Nota (1 a 5 estrelas)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className={`flex-1 py-3 rounded-2xl font-extrabold text-base border transition ${reviewRating >= star ? 'bg-lime-400 border-black text-black' : 'bg-neutral-100 border-neutral-200 text-neutral-400'}`}
                    >
                      ★ {star}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Comentário (opcional)</label>
                <textarea
                  rows={3}
                  placeholder="Pontualidade, pagamento em dia, ambiente de trabalho..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-neutral-100 border border-neutral-300 rounded-2xl p-3 text-base text-black outline-none focus:border-black"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-black hover:bg-neutral-800 text-lime-400 font-extrabold text-sm py-3.5 rounded-2xl transition"
              >
                {submittingReview ? 'Enviando...' : 'Enviar Avaliação ✓'}
              </button>
            </form>
          </div>
        </div>
      )}

      {renderPassModal()}
      {renderPushPromptModal()}
      {renderInstallGuideModal()}
      {renderLegalModal()}

      {/* Barra inferior respeitando a barra inicial do iPhone */}
      <nav
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)' }}
        className="shrink-0 bg-[#0d0d0d] border-t border-neutral-800 px-3 pt-2 z-20"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 gap-2">
          <button
            onClick={() => { setActiveTab('shifts'); setPublishType('shift') }}
            className={`py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition ${
              activeTab === 'shifts'
                ? 'bg-lime-400 text-black font-extrabold shadow-[0_0_20px_rgba(163,230,53,0.3)]'
                : 'bg-neutral-900/90 text-neutral-200 hover:bg-neutral-800 border border-neutral-800 font-bold'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" className="w-4 h-4">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span className="text-[11px] leading-none">Turnos</span>
          </button>

          <button
            onClick={() => { setActiveTab('jobs'); setPublishType('job') }}
            className={`py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition ${
              activeTab === 'jobs'
                ? 'bg-lime-400 text-black font-extrabold shadow-[0_0_20px_rgba(163,230,53,0.3)]'
                : 'bg-neutral-900/90 text-neutral-200 hover:bg-neutral-800 border border-neutral-800 font-bold'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" className="w-4 h-4">
              <rect x="3" y="7" width="18" height="13" rx="2" />
              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span className="text-[11px] leading-none">Vagas</span>
          </button>

          <button
            onClick={() => { setActiveTab('applications'); fetchApplications(profile); fetchAllReviews() }}
            className={`py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition relative ${
              activeTab === 'applications'
                ? 'bg-lime-400 text-black font-extrabold shadow-[0_0_20px_rgba(163,230,53,0.3)]'
                : 'bg-neutral-900/90 text-neutral-200 hover:bg-neutral-800 border border-neutral-800 font-bold'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" className="w-4 h-4">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
            <span className="text-[11px] leading-none">
              {activeRole === 'company' ? 'Candidatos' : 'Candidaturas'}
            </span>
          </button>

          <button
            onClick={() => { setActiveTab('profile'); fetchAllReviews() }}
            className={`py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition ${
              activeTab === 'profile'
                ? 'bg-lime-400 text-black font-extrabold shadow-[0_0_20px_rgba(163,230,53,0.3)]'
                : 'bg-neutral-900/90 text-neutral-200 hover:bg-neutral-800 border border-neutral-800 font-bold'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" className="w-4 h-4">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span className="text-[11px] leading-none">Perfil</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
