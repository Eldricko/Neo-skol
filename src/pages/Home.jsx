import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom' // Tambahkan ini
import { authFetch } from '../hooks/useAuth'     // Tambahkan ini
import Carousel from '../components/Carousel'
import SearchModal from '../components/SearchModal'

function Home({ isLoggedIn }) {
    const [activeTab, setActiveTab] = useState('general')
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [aiQuery, setAiQuery] = useState('')
    const [showSearchModal, setShowSearchModal] = useState(false)
    const [modalSearchType, setModalSearchType] = useState('general')
    const [modalQuery, setModalQuery] = useState('')
    const [username, setUsername] = useState('')
    const [detailItem, setDetailItem] = useState(null); // State untuk modal
    const navigate = useNavigate();

    // State untuk produk dari database
    const [products, setProducts] = useState([])
    const [loadingProducts, setLoadingProducts] = useState(true)

    // State untuk mentor dari database
    const [mentors, setMentors] = useState([])
    const [loadingMentors, setLoadingMentors] = useState(true)

    // Get username if logged in
    useEffect(() => {
        if (isLoggedIn) {
            const storedUsername = localStorage.getItem('username')
            setUsername(storedUsername || 'Pengguna')
        }
    }, [isLoggedIn])

    // Fetch Data Produk dari Database (hanya produk admin: ebook/vr/game)
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('http://localhost/Neo-skul-main/api/courses.php')
                if (!response.ok) throw new Error('Network response was not ok')
                const data = await response.json()
                // Filter hanya produk admin (bukan course mentor)
                const adminProducts = data.filter(p => p.type !== 'course' && p.type !== '')
                setProducts(adminProducts)
            } catch (error) {
                console.error("Gagal mengambil data produk:", error)
            } finally {
                setLoadingProducts(false)
            }
        }
        fetchProducts()
    }, [])

    // Fetch Data Mentor dari Database (role = 'mentor')
    useEffect(() => {
        const fetchMentors = async () => {
            try {
                const response = await fetch('http://localhost/Neo-skul-main/api/mentors.php')
                if (!response.ok) throw new Error('Network response was not ok')
                const data = await response.json()

                // Mapping data dari DB ke format yang digunakan komponen
                const mapped = data.map(m => ({
                    name: m.username,
                    title: m.specialization || 'Mentor',
                    bio: m.bio || '-',
                    image: m.avatar || '/images/mentors/default.jpg',
                    rating: 5.0,
                    reviews: 0,
                    category: m.category || 'all'
                }))

                setMentors(mapped)
            } catch (error) {
                console.error("Gagal mengambil data mentor:", error)
            } finally {
                setLoadingMentors(false)
            }
        }

        fetchMentors()
    }, [])

    const handleSearch = (e) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            setModalQuery(searchQuery)
            setModalSearchType('general')
            setShowSearchModal(true)
        }
    }

    const handleBuy = async (product) => {
        const isUserLoggedIn = localStorage.getItem('userLoggedIn') === 'true'
        const token = localStorage.getItem('auth_token')
        const role = localStorage.getItem('userRole')
        const userId = localStorage.getItem('user_id')

        if (!isUserLoggedIn || !token) {
            alert("Silakan login terlebih dahulu.")
            navigate('/login')
            return
        }
        if (role !== 'client') {
            alert('Hanya pengguna (client) yang dapat membeli produk.')
            return
        }
        try {
            const response = await authFetch('http://localhost/Neo-skul-main/api/cart.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId, course_id: product.id }),
            })
            const result = await response.json()
            if (response.ok) {
                alert("Berhasil masuk keranjang!")
                navigate('/cart')
            } else {
                alert("Gagal: " + result.message)
            }
        } catch (error) {
            alert("Terjadi kesalahan koneksi ke server.")
        }
    }

    const handleAISearch = (e) => {
        e.preventDefault()
        if (aiQuery.trim()) {
            setModalQuery(aiQuery)
            setModalSearchType('ai')
            setShowSearchModal(true)
        }
    }

    const filteredMentors = selectedCategory === 'all'
        ? mentors
        : mentors.filter(mentor => mentor.category === selectedCategory)

    return (
        <div className="home">
            {/* Search Modal */}
            <SearchModal
                isOpen={showSearchModal}
                onClose={() => setShowSearchModal(false)}
                searchType={modalSearchType}
                query={modalQuery}
            />

            {/* Hero Section */}
            <section className="hero">
                <div className="container">
                    <div className="hero-content">
                        <h1 className="hero-title">Your Gateway to Future Learning</h1>
                        <p className="hero-subtitle">
                            Temukan media pembelajaran terbaik, mentor profesional, dan teknologi edukasi inovatifmu dalam satu platform ini.
                        </p>
                        <a href="#product" className="btn btn-secondary">Explore Now</a>
                    </div>
                </div>
            </section>

{/* SEARCH*/}


            {/* Best Seller Products */}
            <section className="bestseller section" id="product">
                <div className="container">
                    <h2 className="section-title">Produk Terbaru</h2>
                    {loadingProducts ? (
                        <p style={{ textAlign: 'center' }}>Memuat produk...</p>
                    ) : (
                        <Carousel items={products} onDetailClick={(item) => setDetailItem(item)} />
                    )}
                </div>
            </section>

            {/* Mentors Section */}
            <section className="mentors section" id="mentor">
                <div className="container">
                    <h2 className="section-title">Mentor Profesional Kami</h2>

                    <div className="mentor-categories">
                        <div
                            className={`mentor-category ${selectedCategory === 'all' ? 'active' : ''}`}
                            onClick={() => setSelectedCategory('all')}
                        >
                            Semua
                        </div>
                        <div
                            className={`mentor-category ${selectedCategory === 'kepelatihan' ? 'active' : ''}`}
                            onClick={() => setSelectedCategory('kepelatihan')}
                        >
                            Kepelatihan
                        </div>
                        <div
                            className={`mentor-category ${selectedCategory === 'keagamaan' ? 'active' : ''}`}
                            onClick={() => setSelectedCategory('keagamaan')}
                        >
                            Keagamaan
                        </div>
                        <div
                            className={`mentor-category ${selectedCategory === 'mathematics' ? 'active' : ''}`}
                            onClick={() => setSelectedCategory('mathematics')}
                        >
                            Matematika
                        </div>
                        <div
                            className={`mentor-category ${selectedCategory === 'language' ? 'active' : ''}`}
                            onClick={() => setSelectedCategory('language')}
                        >
                            Bahasa
                        </div>
                        <div
                            className={`mentor-category ${selectedCategory === 'manajemen' ? 'active' : ''}`}
                            onClick={() => setSelectedCategory('manajemen')}
                        >
                            Manajemen
                        </div>
                    </div>

                    {loadingMentors ? (
                        <p style={{ textAlign: 'center' }}>Memuat mentor...</p>
                    ) : filteredMentors.length === 0 ? (
                        <p style={{ textAlign: 'center' }}>Tidak ada mentor ditemukan.</p>
                    ) : (
                        <div className="mentors-grid">
                            {filteredMentors.map((mentor, index) => (
                                <div key={index} className="mentor-card">
                                    <div className="mentor-image">
                                        <img
                                            src={mentor.image}
                                            alt={mentor.name}
                                            onError={(e) => { e.target.src = '/images/mentors/default.jpg' }}
                                        />
                                    </div>
                                    <div className="mentor-info">
                                        <h3 className="mentor-name">{mentor.name}</h3>
                                        <p className="mentor-title">{mentor.title}</p>
                                        <p className="mentor-bio">{mentor.bio}</p>
                                        <div className="mentor-rating">
                                            {[...Array(5)].map((_, i) => (
                                                <i key={i} className={`fas fa-star${i < Math.floor(mentor.rating) ? '' : '-half-alt'}`}></i>
                                            ))}
                                            <span>{mentor.rating} ({mentor.reviews} ulasan)</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Categories Section */}
            <section className="categories section" id="categories">
                <div className="container">
                    <h2 className="section-title">Kategori Media Pembelajaran</h2>
                    <div className="categories-container">
                        <div className="category-card">
                            <div className="category-img-container">
                                <i className="fas fa-vr-cardboard category-icon"></i>
                            </div>
                            <div className="category-content">
                                <h3 className="category-title">AR/VR</h3>
                                <p>Pelajari materi dengan pengalaman imersif melalui teknologi augmented dan virtual reality.</p>
                            </div>
                        </div>
                        <div className="category-card">
                            <div className="category-img-container">
                                <i className="fas fa-robot category-icon"></i>
                            </div>
                            <div className="category-content">
                                <h3 className="category-title">Robot</h3>
                                <p>Kembangkan keterampilan coding dan engineering dengan kit robot interaktif.</p>
                            </div>
                        </div>
                        <div className="category-card">
                            <div className="category-img-container">
                                <i className="fas fa-book category-icon"></i>
                            </div>
                            <div className="category-content">
                                <h3 className="category-title">E-book</h3>
                                <p>Akses ribuan e-book premium dengan materi yang selalu diperbarui.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
{/* MODAL DETAIL PRODUK */}
            {detailItem && (
                <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px'}}
                     onClick={() => setDetailItem(null)}>
                    <div style={{background:'#fff', borderRadius:'16px', maxWidth:'480px', width:'100%', overflow:'hidden', boxShadow:'0 20px 60px rgba(0,0,0,0.2)'}}
                         onClick={e => e.stopPropagation()}>
                        <img src={detailItem.image} alt={detailItem.title}
                            style={{width:'100%', height:'220px', objectFit:'cover'}}
                            onError={e => e.target.src = '/assets/images/products/Tamplateedukasi.jpeg'} />
                        <div style={{padding:'24px'}}>
                            <span style={{fontSize:'0.78rem', background:'#ede9fe', color:'#6d28d9', padding:'3px 10px', borderRadius:'20px', fontWeight:'700', textTransform:'uppercase'}}>
                                {detailItem.type}
                            </span>
                            <h2 style={{margin:'12px 0 8px', fontSize:'1.3rem', color:'#1e293b'}}>{detailItem.title}</h2>
                            <p style={{color:'#64748b', fontSize:'0.92rem', lineHeight:'1.6', margin:'0 0 16px'}}>{detailItem.description}</p>
                            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                                <span style={{fontSize:'1.3rem', fontWeight:'700', color:'#2563eb'}}>
                                    Rp {parseInt(detailItem.price).toLocaleString('id-ID')}
                                </span>
                                <div style={{display:'flex', gap:'8px'}}>
                                    <button onClick={() => setDetailItem(null)}
                                        style={{padding:'9px 18px', border:'1.5px solid #e2e8f0', borderRadius:'8px', background:'white', color:'#64748b', cursor:'pointer', fontWeight:'600'}}>
                                        Tutup
                                    </button>
                                    <button onClick={() => { setDetailItem(null); handleBuy(detailItem) }}
                                        style={{padding:'9px 22px', background:'linear-gradient(135deg,#2563eb,#1d4ed8)', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'600'}}>
                                        <i className="fas fa-shopping-cart" style={{marginRight:'6px'}}></i>Beli
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Home
