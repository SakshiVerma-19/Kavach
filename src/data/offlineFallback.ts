import { MOCK_FIR_DATABASE, FIR } from './crimeDatabase';

interface FallbackResponse {
  text: string;
  citations: string[]; // List of CrimeNo references
}

export const queryOfflineFallback = (query: string, lang: 'EN' | 'KN', cases: FIR[] = MOCK_FIR_DATABASE): FallbackResponse => {
  const lowercaseQuery = query.toLowerCase();
  
  // 1. Parse Case ID, CaseNo, or CrimeNo
  // Case-ID regex has a LENGTH CAP (\d{1,15}) matching the backend; avoids
  // pathological inputs. parseInt on a capped string stays a safe integer.
  const crimeNoMatch = lowercaseQuery.match(/\b\d{10,18}\b/);
  const caseIdMatch = lowercaseQuery.match(/\b(?:case|fir|master|id|pratishtha|record)\s*(?:no|num|id)?\.?\s*:?\s*#?\s*(\d{1,15})\b/);

  let foundCase: FIR | undefined;
  let hasIdPattern = false;

  if (crimeNoMatch) {
    hasIdPattern = true;
    const cNo = crimeNoMatch[0];
    foundCase = cases.find(c => c.CrimeNo.includes(cNo));
  } else if (caseIdMatch) {
    hasIdPattern = true;
    const idStr = caseIdMatch[1];
    const idNum = parseInt(idStr, 10);
    const safeIdNum = Number.isSafeInteger(idNum) ? idNum : -1;
    // Try CaseMasterID first
    foundCase = cases.find(c => c.CaseMasterID === safeIdNum);
    if (!foundCase) {
      // Try CaseNo exact, suffix, or numeric value match
      foundCase = cases.find(c => c.CaseNo.endsWith(idStr) || c.CaseNo === idStr || parseInt(c.CaseNo, 10) === safeIdNum);
    }
  }

  if (hasIdPattern) {
    if (foundCase) {
      const c = foundCase;
      const accusedNames = c.Accused.map(a => a.AccusedName).join(', ') || 'None';
      const victimNames = c.Victims.map(v => v.VictimName).join(', ') || 'None';
      const compName = c.Complainant?.ComplainantName || 'Unknown';
      const compOcc = c.Complainant?.Occupation || 'Unspecified';
      const arrests = c.ArrestSurrender ? `${c.ArrestSurrender.length} arrests logged` : 'No arrests logged';

      if (lang === 'EN') {
        return {
          text: `**KAVACH Case Intelligence Report**\n\n` +
                `**Case Details:** FIR No: ${c.CaseNo} | Case ID: ${c.CaseMasterID} | Crime No: ${c.CrimeNo}\n` +
                `**Registered Date:** ${c.CrimeRegisteredDate}\n` +
                `**Police Station:** ${c.PoliceStation}\n` +
                `**Offence Category:** ${c.CrimeMajorHead} (${c.CrimeMinorHead}) | Gravity: ${c.GravityOffence}\n` +
                `**Status:** ${c.CaseStatus} | **Arrests:** ${arrests}\n\n` +
                `**People Involved:**\n` +
                `- **Complainant:** ${compName} (${compOcc})\n` +
                `- **Victim(s):** ${victimNames}\n` +
                `- **Accused Suspect(s):** ${accusedNames}\n\n` +
                `**Brief Facts:**\n${c.BriefFacts}`,
          citations: [c.CrimeNo]
        };
      } else {
        return {
          text: `**ಕವಚ್ ಪ್ರಕರಣ ವಿಶ್ಲೇಷಣೆ**\n\n` +
                `**ಪ್ರಕರಣದ ವಿವರಗಳು:** ಎಫ್‌ಐಆರ್ ಸಂಖ್ಯೆ: ${c.CaseNo} | ಐಡಿ: ${c.CaseMasterID} | ಅಪರಾಧ ಸಂಖ್ಯೆ: ${c.CrimeNo}\n` +
                `**ಠಾಣೆ:** ${c.PoliceStation}\n` +
                `**ಅಪರಾಧ ವರ್ಗ:** ${c.CrimeMajorHead} (${c.CrimeMinorHead})\n` +
                `**ಸ್ಥಿತಿ:** ${c.CaseStatus}\n\n` +
                `**ದೂರುದಾರರು:** ${compName}\n` +
                `**ಸಂತ್ರಸ್ತರು:** ${victimNames}\n` +
                `**ಆರೋಪಿಗಳು:** ${accusedNames}\n\n` +
                `**ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ:**\n${c.BriefFactsKannada || c.BriefFacts}`,
          citations: [c.CrimeNo]
        };
      }
    } else {
      if (lang === 'EN') {
        return {
          text: "Case does not exist in the database.",
          citations: []
        };
      } else {
        return {
          text: "ಅಂತಹ ಪ್ರಕರಣವು ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ.",
          citations: []
        };
      }
    }
  }

  
  // Scenario 1 Keywords: Koramangala, ATM, skimmer, Rajesh, Vikram, Amit
  const isScenario1 = lowercaseQuery.includes('koramangala') || 
                      lowercaseQuery.includes('atm') || 
                      lowercaseQuery.includes('skimming') || 
                      lowercaseQuery.includes('rajesh') || 
                      lowercaseQuery.includes('vikram') || 
                      lowercaseQuery.includes('hegde') || 
                      lowercaseQuery.includes('amit');

  // Scenario 2 Keywords: Money trail, shell, crypto, Sanjay, Priyah, transaction, flow
  const isScenario2 = lowercaseQuery.includes('money') || 
                      lowercaseQuery.includes('trail') || 
                      lowercaseQuery.includes('shell') || 
                      lowercaseQuery.includes('crypto') || 
                      lowercaseQuery.includes('sanjay') || 
                      lowercaseQuery.includes('priyadh') || 
                      lowercaseQuery.includes('priyah') || 
                      lowercaseQuery.includes('transaction') || 
                      lowercaseQuery.includes('transfers') ||
                      lowercaseQuery.includes('apex') ||
                      lowercaseQuery.includes('apexx');

  // Scenario 3 Keywords: Jayanagar, repeat, offender, Munna, Jagdish, burglary, housebreaking, lock
  const isScenario3 = lowercaseQuery.includes('jayanagar') || 
                      lowercaseQuery.includes('repeat') || 
                      lowercaseQuery.includes('munna') || 
                      lowercaseQuery.includes('jagdish') || 
                      lowercaseQuery.includes('burglary') || 
                      lowercaseQuery.includes('housebreaking') || 
                      lowercaseQuery.includes('theft');

  // English Responses
  if (lang === 'EN') {
    if (isScenario1) {
      return {
        text: "Analyzing Koramangala ATM Fraud Syndicate: We have detected a pattern of skimming and card cloning in Koramangala. Primary suspect Rajesh Kumar (A1) was arrested at the scene in [FIR: 104430006202600001]. He was found with skimmer hardware and linked to a White Swift (KA-01-MJ-8821) registered to Vikram Hegde (A2). Vikram Hegde is flagged as the Kingpin of this syndicate, also referenced in [FIR: 104430006202600002] involving cash withdrawals by Amit Shah (A3). This gang targets low-patrol ATM kiosks lacking CCTV surveillance.",
        citations: ["104430006202600001", "104430006202600002"]
      };
    }
    
    if (isScenario2) {
      return {
        text: "Tracing Cyber Investment Money Trail: High-fidelity transaction analysis of [FIR: 104430006202600010] reveals that INR 15,00,000 stolen from victim Harish Murthy was routed through a network of shell bank accounts. The chain begins with HDFC account 90876123450 (Holder: Priyadh Nair - A5), which transfers to Apex Shell Enterprise (ICICI - A6), layers into Global Trade LLC, Skyline Holdings, and ultimately washes into Panama Crown Corp, an offshore entity based in Seychelles. Suspect Sanjay Dutt (A4) is flagged as the mastermind controlling these transactions.",
        citations: ["104430006202600010"]
      };
    }

    if (isScenario3) {
      return {
        text: "Evaluating Jayanagar Housebreaking Incidents: A highly active repeat offender pattern has been identified in Jayanagar. Suspicious burglary cases [FIR: 104430006202600020], [FIR: 104430006202600021], and [FIR: 104430006202600023] share an identical modus operandi: targets are locked houses on weekends, the main power grid is sliced to disable CCTVs, and iron grills are cut. Suspect Munna Bhai (A7) is currently absconding with a high Motivated Offender score of 95%. His accomplice Jagdish Rao (A8) is in custody.",
        citations: ["104430006202600020", "104430006202600021", "104430006202600023"]
      };
    }

    // General keyword checks
    if (lowercaseQuery.includes('whitefield') || lowercaseQuery.includes('phishing')) {
      return {
        text: "We have mapped multiple Cyber Phishing and Land Registry Scams in the Whitefield sector. Specifically, [FIR: 104430006202600005] records an electric bill payment fraud, and [FIR: 104430006202600030] records a major INR 45,00,000 land title forgery. Both cases list shell accounts linked to cyber coordinator Sanjay Dutt (A4).",
        citations: ["104430006202600005", "104430006202600030"]
      };
    }

    if (lowercaseQuery.includes('total') || lowercaseQuery.includes('number of cases') || lowercaseQuery.includes('list')) {
      return {
        text: `Project KAVACH Database Status: The local database contains ${cases.length} case records. High-risk zones are concentrated around central and east transit corridors.`,
        citations: ["104430006202600001", "104430006202600010", "104430006202600020"]
      };
    }

    return {
      text: "Intelligence Router: Query received. I am searching the database for matching modus operandi. Try searching for 'Koramangala ATM skimmers', 'Sanjay Dutt money trail', or 'Jayanagar burglary suspects' to see visual linkages.",
      citations: []
    };
  } 
  
  // Kannada Responses
  else {
    if (isScenario1) {
      return {
        text: "ಕೋರಮಂಗಲ ಎಟಿಎಂ ವಂಚನೆ ಜಾಲ ವಿಶ್ಲೇಷಣೆ: ಕೋರಮಂಗಲದಲ್ಲಿ ಕಾರ್ಡ್ ಸ್ಕಿಮ್ಮಿಂಗ್ ಮತ್ತು ಕ್ಲೋನಿಂಗ್ ನಡೆಸುತ್ತಿರುವ ಜಾಲ ಪತ್ತೆಯಾಗಿದೆ. ಪ್ರಮುಖ ಆರೋಪಿ ರಾಜೇಶ್ ಕುಮಾರ್ (A1) ನನ್ನನ್ನು [FIR: 104430006202600001] ರಲ್ಲಿ ಸ್ಥಳದಲ್ಲೇ ಬಂಧಿಸಲಾಗಿದೆ. ಅವನ ಬಳಿ ಸ್ಕಿಮ್ಮರ್ ಸಾಧನ ಪತ್ತೆಯಾಗಿದ್ದು, ವಿಕ್ರಮ್ ಹೆಗಡೆ (A2) ಒಡೆತನದ ಬಿಳಿ ಸ್ವಿಫ್ಟ್ ಕಾರಿಗೆ (KA-01-MJ-8821) ಲಿಂಕ್ ಇದೆ. ವಿಕ್ರಮ್ ಹೆಗಡೆ ಈ ಜಾಲದ ಸೂತ್ರಧಾರನಾಗಿದ್ದು, [FIR: 104430006202600002] ರಲ್ಲಿ ಅಮಿತ್ ಶಾ (A3) ನಗದು ಡ್ರಾ ಮಾಡಿರುವುದಕ್ಕೂ ಇವನೇ ಕುಮ್ಮಕ್ಕು ನೀಡಿದ್ದಾನೆ.",
        citations: ["104430006202600001", "104430006202600002"]
      };
    }

    if (isScenario2) {
      return {
        text: "ಸೈಬರ್ ಹೂಡಿಕೆ ವಂಚನೆ ಹಣದ ಜಾಡು ಪತ್ತೆ: [FIR: 104430006202600010] ರ ತನಿಖೆಯ ಪ್ರಕಾರ, ಸಂತ್ರಸ್ತ ಹರೀಶ್ ಮೂರ್ತಿಯವರಿಂದ ಕದಿಯಲಾದ 15,00,000 ರೂ.ಗಳನ್ನು ಹಲವು ಶೆಲ್ ಖಾತೆಗಳ ಮೂಲಕ ವರ್ಗಾಯಿಸಲಾಗಿದೆ. ಮೊದಲು ಪ್ರಿಯಾ ನಾಯರ್ (A5) ಅವರ ಎಚ್‌ಡಿಎಫ್‌ಸಿ ಖಾತೆಗೆ 90876123450 ವರ್ಗಾವಣೆಯಾಗಿದೆ. ನಂತರ ಅಪೆಕ್ಸ್ ಶೆಲ್ ಕಂಪನಿ (A6), ಗ್ಲೋಬಲ್ ಟ್ರೇಡ್ ಎಲ್‌ಎಲ್‌ಸಿ, ಸ್ಕೈಲೈನ್ ಹೋಲ್ಡಿಂಗ್ಸ್ ಮೂಲಕ ಸೆಶೆಲ್ಸ್ ಆಫ್‌ಶೋರ್ ಖಾತೆಗೆ ಹಣ ತಲುಪಿದೆ. ಸಂಜಯ್ ದತ್ (A4) ಈ ವಹಿವಾಟುಗಳನ್ನು ನಿಯಂತ್ರಿಸುತ್ತಿದ್ದಾನೆ.",
        citations: ["104430006202600010"]
      };
    }

    if (isScenario3) {
      return {
        text: "ಜಯನಗರ ಕಳ್ಳತನ ಪ್ರಕರಣಗಳ ಪರಿಶೀಲನೆ: ಜಯನಗರದಲ್ಲಿ ಸರಣಿ ಮನೆಗಳ್ಳತನದ ಸಾದೃಶ್ಯಗಳು ಕಂಡುಬಂದಿವೆ. [FIR: 104430006202600020], [FIR: 104430006202600021], ಮತ್ತು [FIR: 104430006202600023] ಪ್ರಕರಣಗಳಲ್ಲಿ ಒಂದೇ ರೀತಿಯ ತಂತ್ರ (MO) ಬಳಸಲಾಗಿದೆ: ವಾರಾಂತ್ಯದಲ್ಲಿ ಬೀಗ ಹಾಕಿದ ಮನೆಗಳನ್ನು ಗುರಿಯಾಗಿಸುವುದು, ಪವರ್ ಕಟ್ ಮಾಡಿ ಸಿಸಿಟಿವಿ ಆಫ್ ಮಾಡುವುದು ಮತ್ತು ಕಬ್ಬಿಣದ ಗ್ರಿಲ್ ಕತ್ತರಿಸುವುದು. ಶಂಕಿತ ಮುನ್ನಾ ಭಾಯ್ (A7) ಸದ್ಯ ತಲೆಮರೆಸಿಕೊಂಡಿದ್ದು, ಸಹಚರ ಜಗದೀಶ್ ರಾವ್ (A8) ವಶದಲ್ಲಿದ್ದಾನೆ.",
        citations: ["104430006202600020", "104430006202600021", "104430006202600023"]
      };
    }

    if (lowercaseQuery.includes('whitefield') || lowercaseQuery.includes('phishing')) {
      return {
        text: "ವೈಟ್‌ಫೀಲ್ಡ್ ವಲಯದಲ್ಲಿ ಹಲವು ಸೈಬರ್ ವಂಚನೆಗಳು ದಾಖಲಾಗಿವೆ. [FIR: 104430006202600005] ವಿದ್ಯುತ್ ಬಿಲ್ ವಂಚನೆ ಮತ್ತು [FIR: 104430006202600030] 45,00,000 ರೂ. ನಕಲಿ ಜಮೀನು ನೋಂದಣಿ ಪ್ರಕರಣ ಸೇರಿದೆ. ಇವೆರಡೂ ಸಂಜಯ್ ದತ್ (A4) ಶೆಲ್ ಖಾತೆಗಳಿಗೆ ಲಿಂಕ್ ಹೊಂದಿವೆ.",
        citations: ["104430006202600005", "104430006202600030"]
      };
    }

    return {
      text: "ಮಾಹಿತಿ ರೂಟರ್: ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಸ್ವೀಕರಿಸಲಾಗಿದೆ. ಹೊಂದಾಣಿಕೆಯಾಗುವ ಪ್ರಕರಣಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ. ದಯವಿಟ್ಟು 'ಕೋರಮಂಗಲ ಎಟಿಎಂ', 'ಮುನ್ನಾ ಭಾಯ್ ಜಯನಗರ' ಅಥವಾ 'ಸಂಜಯ್ ದತ್ ಹಣದ ಜಾಡು' ಎಂದು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಧ್ವನಿ ಮೂಲಕ ಕೇಳಿ.",
      citations: []
    };
  }
};
