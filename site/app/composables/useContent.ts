/**
 * Site content (profile, experience, skills, …), typed from the schemas.
 * One shared fetch per page; on the static site the data comes from the HTML payload,
 * so there is no request at runtime. Usage: `const { data: content } = await useContent()`.
 */
export function useContent() {
  return useAsyncData('content', () => $fetch('/api/content'), { deep: false })
}
