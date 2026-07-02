// ============ SEED DATA ============
const SEED_ATTRIBUTES = [
    { id:1, name:"Fiber Type", type:"List", desc:"Optical fiber classification", values:"OS1|OS2|OM1|OM2|OM3|OM4|OM5", unit:"", required:true },
    { id:2, name:"Fiber Count", type:"Numeric Range", desc:"Number of strands", values:"1-288", unit:"strands", required:true },
    { id:3, name:"Connector Type", type:"List", desc:"Terminating connector", values:"LC|SC|ST|FC|MPO|MTP", unit:"", required:true },
    { id:4, name:"Polish Type", type:"List", desc:"End-face finish", values:"UPC|APC|PC", unit:"", required:false },
    { id:5, name:"Voltage Rating", type:"String", desc:"Max voltage per UL", values:"300 V|600 V|1000 V", unit:"V", required:true },
    { id:6, name:"Operating Frequency", type:"Numeric", desc:"Max supported frequency", values:"", unit:"MHz", required:true },
    { id:7, name:"Data Rate", type:"String", desc:"Supported data rate", values:"10 Mb/s|100 Mb/s|1 Gb/s|10 Gb/s", unit:"", required:true },
    { id:8, name:"Conductor Material", type:"List", desc:"Metal used in conductor", values:"Copper|Aluminum|Copper-Clad Aluminum|Tinned Copper", unit:"", required:true },
    { id:9, name:"Conductor Size", type:"String", desc:"Wire gauge (AWG)", values:"", unit:"AWG", required:true },
    { id:10, name:"Number Of Pairs", type:"Numeric", desc:"Twisted pairs count", values:"", unit:"pairs", required:true },
    { id:11, name:"Shield Type", type:"List", desc:"EMI shielding style", values:"UTP|F/UTP|S/FTP|SF/UTP", unit:"", required:false },
    { id:12, name:"Jacket Material", type:"List", desc:"Outer jacket compound", values:"PVC|LSZH|Plenum|Riser|CMP|CMR", unit:"", required:true },
    { id:13, name:"Jacket Color", type:"String", desc:"Outer jacket color", values:"", unit:"", required:false },
    { id:14, name:"Flame Rating", type:"List", desc:"NEC fire rating", values:"CMP|CMR|CM|CMX", unit:"", required:true },
    { id:15, name:"Operating Temperature", type:"Numeric Range", desc:"Storage & operating range", values:"-40 to 75", unit:"°C", required:false },
    { id:16, name:"Certifications", type:"String", desc:"UL, ETL, RoHS, etc.", values:"UL|ETL|RoHS|CE|FCC", unit:"", required:false },
    { id:17, name:"Part Number", type:"String", desc:"OEM SKU", values:"", unit:"", required:true },
    { id:18, name:"UPC Code", type:"String", desc:"Universal Product Code", values:"", unit:"", required:false },
    { id:19, name:"Made In USA", type:"Boolean", desc:"NAFTA / TAA compliant", values:"Yes|No", unit:"", required:false },
    { id:20, name:"Cable Diameter", type:"Numeric", desc:"Outer diameter", values:"", unit:"mm", required:false },
];

const SEED_PROJECTS = [
    { id:1, name:"Cat 3 Cable Extraction", category:"Copper Cable", files:22, accuracy:96, status:"Completed", owner:"Subhash Kumar", updated:"Jul 1, 2026" },
    { id:2, name:"Fiber Pigtails Batch 3", category:"Fiber", files:18, accuracy:94, status:"In Review", owner:"Subhash Kumar", updated:"Jul 2, 2026" },
    { id:3, name:"OM4 MPO Trunk Cables", category:"Fiber", files:12, accuracy:92, status:"In Progress", owner:"Vinod Kumar", updated:"Jun 30, 2026" },
    { id:4, name:"Coaxial Cable RG59/RG6", category:"Copper Cable", files:8, accuracy:89, status:"In Review", owner:"Subhash Kumar", updated:"Jun 28, 2026" },
    { id:5, name:"Fiber Cassettes / Modules", category:"Connectivity", files:15, accuracy:97, status:"Completed", owner:"Priya Sharma", updated:"Jun 25, 2026" },
    { id:6, name:"AV / Pro Audio Cables", category:"Audio / Video", files:9, accuracy:91, status:"In Progress", owner:"Subhash Kumar", updated:"Jun 22, 2026" },
];

const SEED_FILES = [
    { id:1, project:1, name:"GENESIS-SPEC_Category-3-Cable_Riser.pdf", brand:"Genesis", size:"1.2 MB", pages:4, status:"completed" },
    { id:2, project:1, name:"BELDEN_ATMM100_techdata.pdf", brand:"Belden", size:"850 KB", pages:2, status:"completed" },
    { id:3, project:2, name:"CORNING_LC-UPC_OS2_Pigtail.pdf", brand:"Corning", size:"1.8 MB", pages:6, status:"processing" },
    { id:4, project:2, name:"PANDUIT_FiberPigtail_OM4.pdf", brand:"Panduit", size:"2.1 MB", pages:8, status:"queued" },
];

const SEED_EXTRACTIONS = {
    1: [
        { attr:"Fiber Type", value:"N/A", confidence:0, status:"missing" },
        { attr:"Voltage Rating", value:"300 V", confidence:98, status:"correct", source:"Page 2: 'Voltage Rating: 300V'", matched:"300 V" },
        { attr:"Operating Frequency", value:"16 MHz", confidence:95, status:"correct", source:"Page 1 Table: 'Frequency: 16 MHz'", matched:"16 MHz" },
        { attr:"Data Rate", value:"10 Mb/s", confidence:92, status:"correct", source:"Page 1: 'Supports 10BASE-T (10 Mb/s)'", matched:"10 Mb/s" },
        { attr:"Conductor Material", value:"Copper", confidence:99, status:"correct", source:"Page 2: 'Solid Bare Copper'", matched:"Copper" },
        { attr:"Conductor Size", value:"24 AWG", confidence:97, status:"correct", source:"Page 2: '24 AWG solid'", matched:"24 AWG" },
        { attr:"Number Of Pairs", value:"4", confidence:96, status:"correct", source:"Page 1: '4-Pair Category 3 Cable'", matched:"4 pairs" },
        { attr:"Shield Type", value:"UTP", confidence:88, status:"correct", source:"Page 2: 'Unshielded Twisted Pair'", matched:"UTP" },
        { attr:"Jacket Material", value:"CMR", confidence:94, status:"correct", source:"Page 3: 'Jacket: PVC-CMR Riser rated'", matched:"CMR" },
        { attr:"Jacket Color", value:"Gray", confidence:65, status:"low", source:"Page 4: (color inferred from image)", matched:"Gray" },
        { attr:"Flame Rating", value:"CMR", confidence:93, status:"correct", source:"Page 3: 'CMR / UL 1666 rated'", matched:"CMR" },
        { attr:"Operating Temperature", value:"-20 to 60 °C", confidence:78, status:"mid", source:"Page 3 Table: 'Temp Range: -20°C to 60°C'", matched:"-20 to 60" },
        { attr:"Part Number", value:"78411", confidence:100, status:"correct", source:"Page 1 Header: 'PN 78411'", matched:"78411" },
        { attr:"Made In USA", value:"Yes", confidence:85, status:"correct", source:"Page 4: 'Manufactured in the USA'", matched:"Yes" },
    ],
    2: [
        { attr:"Fiber Type", value:"N/A", confidence:0, status:"missing" },
        { attr:"Voltage Rating", value:"300 V", confidence:99, status:"correct", source:"Page 1: 'Voltage: 300V RMS'", matched:"300 V" },
        { attr:"Operating Frequency", value:"16 MHz", confidence:98, status:"correct", source:"Page 2 Table", matched:"16 MHz" },
        { attr:"Conductor Material", value:"Tinned Copper", confidence:91, status:"correct", source:"Page 1: 'Tinned Copper Conductor'", matched:"Tinned Copper" },
        { attr:"Conductor Size", value:"22 AWG", confidence:99, status:"correct", source:"Page 1: '22 AWG stranded'", matched:"22 AWG" },
        { attr:"Number Of Pairs", value:"2", confidence:95, status:"correct", source:"Page 1: '2 pairs (4 conductors)'", matched:"2 pairs" },
        { attr:"Jacket Material", value:"PVC", confidence:97, status:"correct", source:"Page 2: 'PVC Jacket'", matched:"PVC" },
        { attr:"Jacket Color", value:"Chrome Gray", confidence:88, status:"correct", source:"Page 1: 'Chrome Gray Jacket'", matched:"Chrome Gray" },
        { attr:"Part Number", value:"ATMM100", confidence:100, status:"correct", source:"Page 1 Title", matched:"ATMM100" },
    ]
};

const SEED_RESULTS = [
    { part:"78411", brand:"Genesis", fiberType:"N/A", conductor:"24 AWG Solid Copper", pairs:4, voltage:"300 V", freq:"16 MHz", jacket:"CMR", flame:"CMR", status:"Approved" },
    { part:"ATMM100", brand:"Belden", fiberType:"N/A", conductor:"22 AWG Tinned Cu", pairs:2, voltage:"300 V", freq:"16 MHz", jacket:"PVC", flame:"CM", status:"Approved" },
    { part:"F6TSVV", brand:"CommScope", fiberType:"N/A", conductor:"18 AWG Copper", pairs:1, voltage:"600 V", freq:"3 GHz", jacket:"PVC", flame:"CM", status:"Approved" },
    { part:"CCH-CS12-A3-P00RE", brand:"Corning", fiberType:"OM4", conductor:"N/A", pairs:"", voltage:"N/A", freq:"N/A", jacket:"LSZH", flame:"OFNP", status:"Pending" },
    { part:"FC9NN-12L", brand:"Panduit", fiberType:"OM4", conductor:"N/A", pairs:"", voltage:"N/A", freq:"N/A", jacket:"OFNR", flame:"OFNR", status:"Approved" },
    { part:"25AV4-BK", brand:"Southwire", fiberType:"N/A", conductor:"12 AWG Solid Copper", pairs:1, voltage:"600 V", freq:"N/A", jacket:"THHN", flame:"THHN", status:"Approved" },
];

// ============ Local Storage Wrapper ============
const Store = {
    getAttrs: () => JSON.parse(localStorage.getItem("attrs") || JSON.stringify(SEED_ATTRIBUTES)),
    setAttrs: (a) => localStorage.setItem("attrs", JSON.stringify(a)),
    getProjects: () => JSON.parse(localStorage.getItem("projects") || JSON.stringify(SEED_PROJECTS)),
    setProjects: (p) => localStorage.setItem("projects", JSON.stringify(p)),
    getFiles: () => JSON.parse(localStorage.getItem("files") || JSON.stringify(SEED_FILES)),
    setFiles: (f) => localStorage.setItem("files", JSON.stringify(f)),
    getExtractions: () => JSON.parse(localStorage.getItem("extractions") || JSON.stringify(SEED_EXTRACTIONS)),
    setExtractions: (e) => localStorage.setItem("extractions", JSON.stringify(e)),
    getResults: () => JSON.parse(localStorage.getItem("results") || JSON.stringify(SEED_RESULTS)),
    reset: () => localStorage.clear()
};
