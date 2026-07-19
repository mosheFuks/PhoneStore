import './Header.css'

function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <span className="site-header__logo">
          <span className="site-header__logo-cel">Cel</span>Store
        </span>
        <p className="site-header__tagline">Celulares y accesorios — encontrá el tuyo</p>
      </div>
    </header>
  )
}

export default Header
