// API 설정
const API_KEY = '66ae955b4c634fe388cfb007989170e7';
const BASE_URL = 'https://api.themoviedb.org/3';
const NOW_PLAYING_URL = `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR`;

// DOM 요소
const moviesContainer = document.getElementById('movies-container');

// 초기 로딩 표시
function showLoading() {
    moviesContainer.innerHTML = '<div class="loading">영화 정보를 불러오는 중입니다</div>';
}

// 에러 표시
function showError(message) {
    moviesContainer.innerHTML = `
        <div class="error">
            <h3>영화 정보를 불러올 수 없습니다</h3>
            <div class="error-message">${message}</div>
        </div>
    `;
}

// 포스터 이미지 URL 생성
function getPosterUrl(posterPath) {
    if (!posterPath) {
        return null;
    }
    return `https://image.tmdb.org/t/p/w500${posterPath}`;
}

// 날짜 포맷 변경 (YYYY-MM-DD -> YYYY년 MM월 DD일)
function formatDate(dateString) {
    if (!dateString) return '날짜 정보 없음';
    
    try {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}년 ${month}월 ${day}일`;
    } catch (error) {
        return '날짜 정보 없음';
    }
}

// 별점 HTML 생성 (10점 만점을 5점 만점으로 변환)
function createRatingStars(voteAverage) {
    if (!voteAverage || voteAverage === 0) {
        return '<span class="no-rating">별점 없음</span>';
    }
    
    // 10점 만점을 5점 만점으로 변환 (0.5 단위로 반올림)
    const rating = Math.round((voteAverage / 2) * 10) / 10;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHTML = '';
    
    // 채워진 별
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<span class="star filled">★</span>';
    }
    
    // 반 별
    if (hasHalfStar) {
        starsHTML += '<span class="star half">★</span>';
    }
    
    // 빈 별
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<span class="star">☆</span>';
    }
    
    // 점수 표시 추가
    starsHTML += `<span class="rating-score">${rating.toFixed(1)}</span>`;
    
    return starsHTML;
}

// 줄거리 텍스트 자르기 (길면 ... 처리)
function truncateOverview(overview, maxLength = 100) {
    if (!overview) return '줄거리 정보가 없습니다.';
    
    if (overview.length <= maxLength) {
        return overview;
    }
    
    return overview.substring(0, maxLength) + '...';
}

// 영화 카드 HTML 생성
function createMovieCard(movie) {
    const posterUrl = getPosterUrl(movie.poster_path);
    const releaseDate = formatDate(movie.release_date);
    const overview = truncateOverview(movie.overview, 120);
    
    // 포스터가 없는 경우 플레이스홀더 이미지 사용
    const posterHtml = posterUrl 
        ? `<img src="${posterUrl}" alt="${movie.title}" class="movie-poster" loading="lazy">`
        : `<div class="movie-poster placeholder">이미지 없음</div>`;
    
    // 별점 정보 가져오기
    const ratingStars = createRatingStars(movie.vote_average);
    
    return `
        <div class="movie-card">
            ${posterHtml}
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-rating">
                    ${ratingStars}
                </div>
                <p class="movie-date">${releaseDate}</p>
                <p class="movie-overview">${overview}</p>
            </div>
            <div class="movie-overlay">
                <div class="movie-overlay-content">
                    <p style="color: #fff; font-size: 16px;">${movie.title}</p>
                </div>
            </div>
        </div>
    `;
}

// 영화 데이터 렌더링
function renderMovies(movies) {
    if (!movies || movies.length === 0) {
        showError('표시할 영화가 없습니다.');
        return;
    }

    // 첫 20개 영화만 표시 (API는 더 많은 영화를 반환할 수 있음)
    const moviesToShow = movies.slice(0, 20);
    
    const moviesHTML = moviesToShow.map(movie => createMovieCard(movie)).join('');
    moviesContainer.innerHTML = moviesHTML;
}

// 상영 중인 영화 가져오기
async function fetchNowPlayingMovies() {
    try {
        showLoading();
        
        const response = await fetch(NOW_PLAYING_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP 오류! 상태: ${response.status}`);
        }
        
        const data = await response.json();
        
        // 결과가 성공적으로 왔는지 확인
        if (!data.results) {
            throw new Error('영화 데이터를 찾을 수 없습니다.');
        }
        
        renderMovies(data.results);
        
    } catch (error) {
        console.error('영화를 불러오는 중 오류 발생:', error);
        showError(`오류가 발생했습니다: ${error.message}`);
    }
}

// 페이지 로드 시 영화 데이터 가져오기
window.addEventListener('DOMContentLoaded', () => {
    fetchNowPlayingMovies();
});

// 이미지 로드 에러 처리 (실제로는 HTML 내에서 처리됨)
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG' && e.target.classList.contains('movie-poster')) {
        e.target.style.display = 'none';
        const placeholder = document.createElement('div');
        placeholder.className = 'movie-poster placeholder';
        placeholder.textContent = '이미지 없음';
        e.target.parentNode.insertBefore(placeholder, e.target);
    }
}, true);

