import re

with open("src/App.tsx", "r") as f:
    content = f.read()

not_found = """
function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
      <h1 className="text-6xl font-serif font-bold text-charcoal mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">Oops! The page you're looking for doesn't exist.</p>
      <a href="/" className="px-6 py-3 bg-magenta text-white rounded-full font-medium hover:bg-rose-pink transition-colors">
        Go Home
      </a>
    </div>
  );
}
"""

content = content.replace("function ProtectedRoute", not_found + "\nfunction ProtectedRoute")

route_add = '<Route path="*" element={<NotFound />} />'

content = content.replace("</Route>\\n            {/* Admin Routes */}", "  " + route_add + "\\n            </Route>\\n            {/* Admin Routes */}")

with open("src/App.tsx", "w") as f:
    f.write(content)
