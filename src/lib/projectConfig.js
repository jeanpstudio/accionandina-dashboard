/**
 * Arma la configuración efectiva de un proyecto para una temporada.
 * Cada valor específico de temporada tiene prioridad; si falta, se usa el
 * valor general del proyecto y, para los campos con valor predeterminado,
 * se aplica el mismo fallback que utilizan los formularios del módulo.
 */
export function getProjectConfigForSeason(project, seasonName) {
  // Sin proyecto no existe una configuración que se pueda resolver.
  if (!project) return null;

  // Sin temporada solicitada, devuelve solo los campos generales del proyecto.
  if (!seasonName) {
    return {
      // Parámetros de calendario y metas usados para calcular el seguimiento.
      start_date: project.start_date,
      season_duration_months: project.season_duration_months || 12,
      monthly_photos_target: project.monthly_photos_target || 10,
      monthly_posts_target: project.monthly_posts_target || 4,
      override_season_rules: project.override_season_rules || false,
      // Normaliza los campos de lista para que sus consumidores siempre puedan iterarlos.
      custom_video_months: Array.isArray(project.custom_video_months) ? project.custom_video_months : [],
      custom_campaign_requirements: Array.isArray(project.custom_campaign_requirements) ? project.custom_campaign_requirements : [],
      status: project.status || "activo"
    };
  }

  // Busca la temporada ignorando espacios al principio/final de cada nombre,
  // para tolerar diferencias de formato en los datos almacenados.
  const config = project.project_season_configs?.find(
    (c) => (c.season_name || "").trim() === seasonName.trim()
  );

  // En cada campo, null/undefined significan "heredar del proyecto";
  // un valor explícito como false o 0 se conserva en esta rama.
  return {
    start_date: config?.start_date !== undefined && config?.start_date !== null 
      ? config.start_date 
      : project.start_date,
    season_duration_months: config?.season_duration_months !== undefined && config?.season_duration_months !== null 
      ? config.season_duration_months 
      : (project.season_duration_months || 12),
    monthly_photos_target: config?.monthly_photos_target !== undefined && config?.monthly_photos_target !== null 
      ? config.monthly_photos_target 
      : (project.monthly_photos_target || 10),
    monthly_posts_target: config?.monthly_posts_target !== undefined && config?.monthly_posts_target !== null 
      ? config.monthly_posts_target 
      : (project.monthly_posts_target || 4),
    override_season_rules: config?.override_season_rules !== undefined && config?.override_season_rules !== null 
      ? config.override_season_rules 
      : (project.override_season_rules || false),
    custom_video_months: config?.custom_video_months !== undefined && config?.custom_video_months !== null 
      ? (Array.isArray(config.custom_video_months) ? config.custom_video_months : [])
      : (Array.isArray(project.custom_video_months) ? project.custom_video_months : []),
    custom_campaign_requirements: config?.custom_campaign_requirements !== undefined && config?.custom_campaign_requirements !== null 
      ? (Array.isArray(config.custom_campaign_requirements) ? config.custom_campaign_requirements : [])
      : (Array.isArray(project.custom_campaign_requirements) ? project.custom_campaign_requirements : []),
    status: config?.status !== undefined && config?.status !== null 
      ? config.status 
      : (project.status || "activo")
  };
}
