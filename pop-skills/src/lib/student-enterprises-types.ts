/** GET /api/student/enterprises — compatible companies for student parcours */
export type StudentEnterprise = {
  id: string;
  name: string;
  logoUrl: string;
  categoryLabelFr: string;
  categoryLabelEn: string;
  location: string;
  openRolesLabelFr: string;
  openRolesLabelEn: string;
};
