import re

with open("src/pages/admin/PostEditor.tsx", "r") as f:
    content = f.read()

content = content.replace(
'''        <div className="pt-6 border-t border-gray-200">
        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Author Details</h3>''',
'''        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Author Details</h3>'''
)

with open("src/pages/admin/PostEditor.tsx", "w") as f:
    f.write(content)
