export default function TestPage() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-600 mb-4">
          Tailwind CSS 테스트
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-4">
          <h2 className="text-2xl font-semibold mb-2">카드 테스트</h2>
          <p className="text-gray-600">
            이 텍스트가 스타일이 적용되어 보인다면 Tailwind가 작동합니다.
          </p>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-red-500 text-white p-4 rounded">빨간색</div>
          <div className="bg-green-500 text-white p-4 rounded">초록색</div>
          <div className="bg-blue-500 text-white p-4 rounded">파란색</div>
        </div>
        
        <button className="mt-4 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded">
          버튼 테스트
        </button>
      </div>
    </div>
  )
}