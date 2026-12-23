/* ---------- PostHog analytics (via the Cloudflare Worker proxy) ---------- */
const POSTHOG_KEY = "phc_xPJwB9gaZrLAUkTy78YpLS69pDEhvmRtew2ZH4XdEQ4J";
const POSTHOG_PROXY = "https://fsd-cdn.fsd-edge.workers.dev";
(function () {
  // Tracking runs only on fsd-news; on any other host (e.g. olechka-lunch) PostHog is never loaded.
  if (!POSTHOG_KEY || location.hostname !== "fsd-news.onrender.com") { window.track = function () {}; return; }
  // PostHog JS snippet (loader). api_host is the proxy, so /static/array.js is served through the Worker.
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){return"posthog"+(t?"."+t:"")},u.people.toString=function(){return u.toString()+".people"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupsForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_PROXY,
    ui_host: "https://us.posthog.com",
    person_profiles: "always",
    disable_session_recording: false,
  });
  window.track = function (name, props) {
    try { if (window.posthog && posthog.capture) posthog.capture(name, props || {}); } catch (_) {}
  };
})();
