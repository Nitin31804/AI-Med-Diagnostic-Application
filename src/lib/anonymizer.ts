export function anonymizePHI(text: string): string {
  let safeText = text;
  
  // 1. Strip Email Addresses
  safeText = safeText.replace(/[\w.-]+@[\w.-]+\.\w+/g, "[EMAIL_REMOVED]");
  
  // 2. Strip Phone Numbers (US format)
  safeText = safeText.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, "[PHONE_REMOVED]");
  
  // 3. Strip Social Security Numbers
  safeText = safeText.replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[SSN_REMOVED]");
  
  // 4. Strip Dates of Birth (basic DD/MM/YYYY or MM/DD/YYYY)
  safeText = safeText.replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, "[DOB_REMOVED]");

  return safeText;
}

// Example usage before sending to AI:
// const safePrompt = anonymizePHI(userMedicalInput);
// await aiProvider.generateText(safePrompt);

