import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView, StatusBar, View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";

const C = { green: "#087F5B", dark: "#102D23", mint: "#E4F5EC", bg: "#F4F8F5", white: "#FFFFFF", muted: "#687A71", line: "#E1EAE4", orange: "#F4A340" };
const INITIAL_JOBS = [
  { id: "1", title: "Limpieza de apartamento", category: "Limpieza", place: "La Vega, Centro", date: "Hoy · 2:00 p. m.", price: 1800, detail: "Limpieza general de apartamento de 2 habitaciones.", status: "Disponible" },
  { id: "2", title: "Ayudante para mudanza", category: "Carga y mudanza", place: "Santo Domingo, Naco", date: "Mañana · 9:00 a. m.", price: 2500, detail: "Ayudar a mover cajas y muebles pequeños.", status: "Disponible" },
  { id: "3", title: "Pintar una habitación", category: "Mantenimiento", place: "Santiago, Los Jardines", date: "Sábado · 8:30 a. m.", price: 3200, detail: "Pintar una habitación. Materiales incluidos.", status: "Disponible" }
];
const money = (n) => "RD$ " + Number(n).toLocaleString("es-DO");

function Pill({ children, active, onPress }) {
  return <TouchableOpacity onPress={onPress} style={[styles.pill, active && styles.pillActive]}><Text style={[styles.pillText, active && styles.pillTextActive]}>{children}</Text></TouchableOpacity>;
}
function categoryEmoji(category) {
  if (category === "Limpieza") return "🧹";
  if (category === "Carga y mudanza") return "📦";
  if (category === "Mantenimiento") return "🛠️";
  if (category === "Cuidado") return "💚";
  return "✨";
}

function JobCard({ job, onAction, actionLabel = "Me interesa" }) {
  return <View style={styles.jobCard}>
    <View style={styles.jobTop}><View style={styles.categoryIcon}><Text style={{fontSize:21}}>{categoryEmoji(job.category)}</Text></View><View style={{flex:1}}><Text style={styles.jobTitle}>{job.title}</Text><Text style={styles.jobMeta}>{job.category} · {job.place}</Text></View></View>
    <Text style={styles.jobDetail}>{job.detail}</Text>
    <View style={styles.jobBottom}><View><Text style={styles.price}>{money(job.price)}</Text><Text style={styles.jobMeta}>{job.date}</Text></View><TouchableOpacity style={styles.smallButton} onPress={() => onAction(job)}><Text style={styles.smallButtonText}>{actionLabel}</Text></TouchableOpacity></View>
  </View>;
}

export default function App() {
  const [tab, setTab] = useState("Inicio");
  const [role, setRole] = useState("Cliente");
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [filter, setFilter] = useState("Todos");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Limpieza");
  const [place, setPlace] = useState("La Vega");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState("Flexible");
  const [detail, setDetail] = useState("");
  const [accepted, setAccepted] = useState([]);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadSavedData = async () => {
      try {
        const savedJobs = await AsyncStorage.getItem("@labora/jobs");
        const savedAccepted = await AsyncStorage.getItem("@labora/accepted");
        if (mounted && savedJobs) setJobs(JSON.parse(savedJobs));
        if (mounted && savedAccepted) setAccepted(JSON.parse(savedAccepted));
      } catch (error) {
        console.warn("No se pudieron cargar los datos guardados de LABORA.", error);
      } finally {
        if (mounted) setStorageReady(true);
      }
    };
    loadSavedData();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    const saveData = async () => {
      try {
        await AsyncStorage.multiSet([
          ["@labora/jobs", JSON.stringify(jobs)],
          ["@labora/accepted", JSON.stringify(accepted)]
        ]);
      } catch (error) {
        console.warn("No se pudieron guardar los datos de LABORA.", error);
      }
    };
    saveData();
  }, [jobs, accepted, storageReady]);

  const categories = ["Todos", "Limpieza", "Mantenimiento", "Carga y mudanza", "Cuidado", "Otros"];
  const visibleJobs = useMemo(() => jobs.filter(j => (filter === "Todos" || j.category === filter) && (j.title + j.category + j.place).toLowerCase().includes(search.toLowerCase())), [jobs, filter, search]);

  const publish = () => {
    if (!title.trim() || !price.trim() || !place.trim()) {
      Alert.alert("Faltan datos", "Escribe el trabajo, el precio y la ubicación para publicarlo.");
      return;
    }
    const newJob = { id: String(Date.now()), title: title.trim(), category, place: place.trim(), date, price: Number(price), detail: detail.trim() || "Detalles por confirmar con el cliente.", status: "Disponible" };
    setJobs(current => [newJob, ...current]);
    setTitle(""); setPrice(""); setDetail(""); setTab("Trabajos");
    Alert.alert("¡Trabajo publicado!", "Tu oferta se guardó en este teléfono. Todavía no se comparte con otros usuarios.");
  };
  const interest = (job) => {
    setAccepted(current => current.includes(job.id) ? current : [...current, job.id]);
    Alert.alert("¡Listo!", "Marcaste interés en: " + job.title + ". Esta versión es una demostración; todavía no envía avisos reales.");
  };

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
    <View style={styles.header}>
      <View style={styles.brandMark}><Text style={styles.brandMarkText}>L</Text></View>
      <View style={{flex:1}}><Text style={styles.brand}>LABORA</Text><Text style={styles.tagline}>Oportunidades cerca de ti</Text></View>
      <View style={styles.locationChip}><Text style={styles.locationText}>📍 RD</Text></View>
    </View>
    <View style={styles.roleRow}>
      <Text style={styles.roleLabel}>Estoy aquí como</Text>
      <View style={styles.roleSwitch}><TouchableOpacity onPress={() => setRole("Cliente")} style={[styles.roleOption, role === "Cliente" && styles.roleOptionActive]}><Text style={[styles.roleText, role === "Cliente" && styles.roleTextActive]}>Cliente</Text></TouchableOpacity><TouchableOpacity onPress={() => setRole("Trabajador")} style={[styles.roleOption, role === "Trabajador" && styles.roleOptionActive]}><Text style={[styles.roleText, role === "Trabajador" && styles.roleTextActive]}>Trabajador</Text></TouchableOpacity></View>
    </View>

    <ScrollView style={styles.content} contentContainerStyle={{paddingBottom:28}} showsVerticalScrollIndicator={false}>
      {tab === "Inicio" && <>
        <View style={styles.hero}><Text style={styles.heroEyebrow}>TRABAJO LOCAL, MÁS FÁCIL</Text><Text style={styles.heroTitle}>{role === "Cliente" ? "Encuentra ayuda.
Resuelve hoy." : "Tu próximo trabajo
puede estar cerca."}</Text><Text style={styles.heroText}>{role === "Cliente" ? "Publica lo que necesitas y conecta con personas que saben hacerlo." : "Descubre oportunidades, elige las que te convienen y gana por tus habilidades."}</Text><TouchableOpacity style={styles.heroButton} onPress={() => setTab(role === "Cliente" ? "Publicar" : "Trabajos")}><Text style={styles.heroButtonText}>{role === "Cliente" ? "＋ Publicar un trabajo" : "Ver oportunidades"}  →</Text></TouchableOpacity><View style={styles.heroDecor}><Text style={{fontSize:50}}>🤝</Text></View></View>
        <View style={styles.statsRow}><View style={styles.statCard}><Text style={styles.statNum}>{jobs.length}</Text><Text style={styles.statLabel}>Trabajos de muestra</Text></View><View style={styles.statCard}><Text style={styles.statNum}>RD$</Text><Text style={styles.statLabel}>Precios en pesos</Text></View><View style={styles.statCard}><Text style={styles.statNum}>🇩🇴</Text><Text style={styles.statLabel}>Hecho para RD</Text></View></View>
        <View style={styles.sectionHeader}><View><Text style={styles.sectionTitle}>Oportunidades recientes</Text><Text style={styles.sectionSub}>Ejemplos para probar la app</Text></View><TouchableOpacity onPress={() => setTab("Trabajos")}><Text style={styles.seeAll}>Ver todas →</Text></TouchableOpacity></View>
        {jobs.slice(0,2).map(job => <JobCard key={job.id} job={job} onAction={interest} actionLabel={role === "Cliente" ? "Ver trabajo" : accepted.includes(job.id) ? "Me interesa ✓" : "Me interesa"} />)}
        <View style={styles.note}><Text style={styles.noteIcon}>🔒</Text><Text style={styles.noteText}>Los trabajos y tus intereses se guardan en este teléfono aunque cierres la app. Todavía no se sincronizan con otros teléfonos.</Text></View>
      </>}
      {tab === "Trabajos" && <>
        <Text style={styles.pageTitle}>Trabajos disponibles</Text><Text style={styles.pageSub}>Encuentra una oportunidad que encaje contigo.</Text>
        <View style={styles.searchBox}><Text style={{fontSize:17}}>⌕</Text><TextInput value={search} onChangeText={setSearch} placeholder="Buscar trabajo o ubicación" placeholderTextColor="#8A9992" style={styles.searchInput} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:12}}>{categories.map(cat => <Pill key={cat} active={filter===cat} onPress={() => setFilter(cat)}>{cat}</Pill>)}</ScrollView>
        {visibleJobs.length ? visibleJobs.map(job => <JobCard key={job.id} job={job} onAction={interest} actionLabel={accepted.includes(job.id) ? "Me interesa ✓" : role === "Cliente" ? "Ver trabajo" : "Me interesa"} />) : <View style={styles.empty}><Text style={{fontSize:32}}>🔎</Text><Text style={styles.emptyTitle}>No encontramos trabajos</Text><Text style={styles.pageSub}>Prueba otra palabra o categoría.</Text></View>}
      </>}
      {tab === "Publicar" && <>
        <Text style={styles.pageTitle}>Publica un trabajo</Text><Text style={styles.pageSub}>Describe lo que necesitas y cuánto ofreces.</Text>
        <View style={styles.formCard}>
          <Text style={styles.label}>¿Qué trabajo necesitas? *</Text><TextInput value={title} onChangeText={setTitle} placeholder="Ej. Limpiar una casa" style={styles.input} placeholderTextColor="#8A9992" />
          <Text style={styles.label}>Categoría</Text><ScrollView horizontal showsHorizontalScrollIndicator={false}>{categories.filter(x=>x!=="Todos").map(cat=><Pill key={cat} active={category===cat} onPress={()=>setCategory(cat)}>{cat}</Pill>)}</ScrollView>
          <Text style={styles.label}>Ubicación *</Text><TextInput value={place} onChangeText={setPlace} placeholder="Ciudad o sector" style={styles.input} placeholderTextColor="#8A9992" />
          <Text style={styles.label}>Precio ofrecido (RD$) *</Text><TextInput value={price} onChangeText={setPrice} placeholder="Ej. 1800" keyboardType="numeric" style={styles.input} placeholderTextColor="#8A9992" />
          <Text style={styles.label}>¿Cuándo?</Text><View style={styles.dateRow}>{["Hoy","Mañana","Flexible"].map(d=><Pill key={d} active={date===d} onPress={()=>setDate(d)}>{d}</Pill>)}</View>
          <Text style={styles.label}>Detalles adicionales</Text><TextInput value={detail} onChangeText={setDetail} placeholder="Describe las tareas, duración o materiales..." multiline style={[styles.input, styles.textArea]} placeholderTextColor="#8A9992" />
          <TouchableOpacity style={styles.submitButton} onPress={publish}><Text style={styles.submitButtonText}>Publicar trabajo  →</Text></TouchableOpacity>
          <Text style={styles.formHint}>* Campos obligatorios. El trabajo se guarda en este teléfono, no se publica en internet.</Text>
        </View>
      </>}
      {tab === "Perfil" && <>
        <Text style={styles.pageTitle}>Mi perfil</Text><Text style={styles.pageSub}>Así se verá tu espacio personal en LABORA.</Text>
        <View style={styles.profileCard}><View style={styles.avatar}><Text style={{fontSize:32}}>{role === "Cliente" ? "🙂" : "🧑‍🔧"}</Text></View><Text style={styles.profileName}>{role === "Cliente" ? "Nuevo cliente" : "Nuevo trabajador"}</Text><Text style={styles.pageSub}>Cuenta de demostración · República Dominicana</Text><View style={styles.profileLine}/><Text style={styles.label}>Tipo de cuenta</Text><View style={styles.profileRoles}><Pill active={role==="Cliente"} onPress={()=>setRole("Cliente")}>Cliente</Pill><Pill active={role==="Trabajador"} onPress={()=>setRole("Trabajador")}>Trabajador</Pill></View><View style={styles.profileLine}/><Text style={styles.label}>Tus habilidades</Text><Text style={styles.pageSub}>En la siguiente versión podrás añadir servicios, experiencia, horario y zona de trabajo.</Text><TouchableOpacity style={styles.submitButton} onPress={()=>Alert.alert("Próximamente","El registro real y la edición del perfil se añadirán al conectar una base de datos.")}><Text style={styles.submitButtonText}>Completar perfil  →</Text></TouchableOpacity></View>
        <View style={styles.note}><Text style={styles.noteIcon}>☁️</Text><Text style={styles.noteText}>Los trabajos se guardan en este teléfono. Los perfiles y la sincronización entre teléfonos requieren una base de datos en la nube.</Text></View>
      </>}
    </ScrollView>
    <View style={styles.tabBar}>{[["Inicio","⌂"],["Trabajos","▤"],["Publicar","＋"],["Perfil","◉"]].map(([name,icon])=><TouchableOpacity key={name} onPress={()=>setTab(name)} style={styles.tabItem}><Text style={[styles.tabIcon, tab===name && styles.tabIconActive]}>{icon}</Text><Text style={[styles.tabLabel, tab===name && styles.tabLabelActive]}>{name}</Text>{tab===name && <View style={styles.tabDot}/>}</TouchableOpacity>)}</View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg}, header:{flexDirection:"row",alignItems:"center",paddingHorizontal:20,paddingTop:12,paddingBottom:14,gap:11},brandMark:{width:46,height:46,borderRadius:16,backgroundColor:C.green,alignItems:"center",justifyContent:"center",shadowColor:C.green,shadowOffset:{width:0,height:5},shadowOpacity:0.2,shadowRadius:8,elevation:4},brandMarkText:{fontSize:25,fontWeight:"900",color:C.white},brand:{fontSize:20,fontWeight:"900",letterSpacing:1.4,color:C.dark},tagline:{fontSize:11,color:C.muted,marginTop:1},locationChip:{backgroundColor:C.white,borderColor:C.line,borderWidth:1,borderRadius:18,paddingHorizontal:12,paddingVertical:8},locationText:{fontSize:12,fontWeight:"700",color:C.dark},
  roleRow:{marginHorizontal:20,marginBottom:16,backgroundColor:C.white,borderRadius:16,padding:9,paddingLeft:14,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderWidth:1,borderColor:C.line,shadowColor:"#173D2D",shadowOffset:{width:0,height:3},shadowOpacity:0.04,shadowRadius:8,elevation:1},roleLabel:{fontSize:12,color:C.muted,fontWeight:"600"},roleSwitch:{flexDirection:"row",backgroundColor:C.bg,borderRadius:10,padding:3},roleOption:{paddingVertical:7,paddingHorizontal:12,borderRadius:8},roleOptionActive:{backgroundColor:C.green},roleText:{fontSize:12,color:C.muted,fontWeight:"700"},roleTextActive:{color:C.white},
  content:{flex:1,paddingHorizontal:20},hero:{backgroundColor:C.dark,borderRadius:26,padding:23,overflow:"hidden",minHeight:270,marginBottom:16,borderWidth:1,borderColor:"#214A39"},heroEyebrow:{color:"#A6DCC3",fontSize:10,fontWeight:"800",letterSpacing:1.5,marginBottom:12},heroTitle:{fontSize:30,lineHeight:35,color:C.white,fontWeight:"900",maxWidth:"85%"},heroText:{color:"#D2E4DA",fontSize:13,lineHeight:20,marginTop:10,maxWidth:"86%"},heroButton:{backgroundColor:"#B7F0D0",alignSelf:"flex-start",paddingHorizontal:16,paddingVertical:13,borderRadius:13,marginTop:19,shadowColor:"#000000",shadowOffset:{width:0,height:3},shadowOpacity:0.12,shadowRadius:5,elevation:2},heroButtonText:{color:C.dark,fontSize:13,fontWeight:"800"},heroDecor:{position:"absolute",right:8,bottom:18,opacity:0.22},
  statsRow:{flexDirection:"row",gap:9,marginBottom:24},statCard:{flex:1,backgroundColor:C.white,borderWidth:1,borderColor:C.line,borderRadius:17,padding:13,shadowColor:"#173D2D",shadowOffset:{width:0,height:3},shadowOpacity:0.035,shadowRadius:7,elevation:1},statNum:{fontSize:20,fontWeight:"900",color:C.green},statLabel:{fontSize:10,color:C.muted,marginTop:5,lineHeight:14},sectionHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},sectionTitle:{fontSize:18,fontWeight:"900",color:C.dark},sectionSub:{fontSize:12,color:C.muted,marginTop:4},seeAll:{fontSize:12,color:C.green,fontWeight:"800"},
  jobCard:{backgroundColor:C.white,borderRadius:20,borderWidth:1,borderColor:C.line,padding:16,marginBottom:12,shadowColor:"#173D2D",shadowOffset:{width:0,height:4},shadowOpacity:0.045,shadowRadius:10,elevation:2},jobTop:{flexDirection:"row",alignItems:"center",gap:11},categoryIcon:{width:47,height:47,borderRadius:15,backgroundColor:C.mint,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#D5EDE0"},jobTitle:{fontSize:14,fontWeight:"800",color:C.dark},jobMeta:{fontSize:11,color:C.muted,marginTop:5},jobDetail:{fontSize:12,lineHeight:18,color:"#53635B",marginTop:13},jobBottom:{borderTopWidth:1,borderTopColor:"#EDF1EE",marginTop:14,paddingTop:12,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},price:{fontSize:17,fontWeight:"900",color:C.green},smallButton:{backgroundColor:C.mint,paddingVertical:10,paddingHorizontal:14,borderRadius:11,minHeight:41,justifyContent:"center",borderWidth:1,borderColor:"#D5EDE0"},smallButtonText:{fontSize:11,color:C.green,fontWeight:"800"},
  note:{backgroundColor:"#EDF5F0",borderRadius:14,padding:13,flexDirection:"row",gap:9,marginTop:4,marginBottom:12},noteIcon:{fontSize:18},noteText:{flex:1,fontSize:11,lineHeight:17,color:"#486157"},pageTitle:{fontSize:27,fontWeight:"900",color:C.dark,marginTop:8},pageSub:{fontSize:13,color:C.muted,lineHeight:20,marginTop:5,marginBottom:16},searchBox:{backgroundColor:C.white,borderColor:C.line,borderWidth:1,borderRadius:13,flexDirection:"row",alignItems:"center",paddingHorizontal:13,marginBottom:14,minHeight:48,gap:8},searchInput:{flex:1,fontSize:13,color:C.dark,paddingVertical:10},pill:{borderRadius:20,borderWidth:1,borderColor:C.line,backgroundColor:C.white,paddingHorizontal:13,paddingVertical:9,marginRight:7,marginBottom:5,minHeight:36,justifyContent:"center"},pillActive:{backgroundColor:C.green,borderColor:C.green},pillText:{fontSize:11,color:C.muted,fontWeight:"700"},pillTextActive:{color:C.white},empty:{alignItems:"center",padding:35,backgroundColor:C.white,borderRadius:18},emptyTitle:{fontSize:16,fontWeight:"800",color:C.dark,marginTop:10},
  formCard:{backgroundColor:C.white,borderRadius:18,borderWidth:1,borderColor:C.line,padding:16,marginBottom:20},label:{fontSize:12,fontWeight:"800",color:C.dark,marginBottom:8,marginTop:13},input:{borderWidth:1,borderColor:C.line,borderRadius:11,paddingHorizontal:12,paddingVertical:12,fontSize:13,color:C.dark,backgroundColor:"#FCFDFC",minHeight:46},textArea:{minHeight:90,textAlignVertical:"top"},dateRow:{flexDirection:"row",marginBottom:4},submitButton:{backgroundColor:C.green,borderRadius:14,padding:15,alignItems:"center",justifyContent:"center",minHeight:50,marginTop:18,shadowColor:C.green,shadowOffset:{width:0,height:4},shadowOpacity:0.16,shadowRadius:7,elevation:3},submitButtonText:{fontSize:13,fontWeight:"900",color:C.white},formHint:{fontSize:10,color:C.muted,lineHeight:15,marginTop:10},profileCard:{backgroundColor:C.white,borderWidth:1,borderColor:C.line,borderRadius:18,padding:18,alignItems:"center'},avatar:{width:76,height:76,borderRadius:25,backgroundColor:C.mint,alignItems:"center",justifyContent:"center",marginBottom:10},profileName:{fontSize:18,fontWeight:"900",color:C.dark},profileLine:{height:1,backgroundColor:C.line,alignSelf:"stretch",marginVertical:17},profileRoles:{flexDirection:"row",alignSelf:"stretch"},tabBar:{backgroundColor:C.white,borderTopWidth:1,borderTopColor:C.line,flexDirection:"row",paddingTop:10,paddingBottom:9,paddingHorizontal:8,shadowColor:"#173D2D",shadowOffset:{width:0,height:-3},shadowOpacity:0.035,shadowRadius:8,elevation:7},tabItem:{flex:1,alignItems:"center",justifyContent:"center",minHeight:48},tabIcon:{fontSize:21,color:"#8A9992"},tabIconActive:{color:C.green},tabLabel:{fontSize:10,color:"#8A9992",fontWeight:"600",marginTop:2},tabLabelActive:{color:C.green,fontWeight:"900"},tabDot:{width:4,height:4,borderRadius:2,backgroundColor:C.green,marginTop:3}
});
