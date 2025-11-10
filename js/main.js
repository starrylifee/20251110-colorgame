document.addEventListener('DOMContentLoaded', () => {
    // --- 상태 변수 ---
    let mixingMode = 'subtractive'; // 'subtractive' (감산), 'additive' (가산)
    let gameMode = 'quiz'; // 'quiz', 'custom', 'test'
    let correctAnswerHex = '';

    // --- DOM 요소 ---
    const mixingModeDisplay = document.getElementById('mixing-mode-display');
    const color1Box = document.getElementById('color1-box');
    const color2Box = document.getElementById('color2-box');
    const color1Input = document.getElementById('color1-input');
    const color2Input = document.getElementById('color2-input');
    const color1Hex = document.getElementById('color1-hex');
    const color2Hex = document.getElementById('color2-hex');
    const resultArea = document.getElementById('result-area');
    const controlsArea = document.getElementById('controls-area');
    const messageBar = document.getElementById('message-bar');

    const mixingModeBtns = document.querySelectorAll('.mixing-mode-btn');
    const gameModeBtns = document.querySelectorAll('.game-mode-btn');

    // --- 유틸리티 함수 ---
    const hexToRgb = (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    };

    const rgbToHex = (r, g, b) => {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toLowerCase();
    };

    const generateRandomColor = () => {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    };

    // --- 색상 혼합 함수 ---
    const mixAdditive = (rgb1, rgb2) => {
        const r = Math.round((rgb1.r + rgb2.r) / 2);
        const g = Math.round((rgb1.g + rgb2.g) / 2);
        const b = Math.round((rgb1.b + rgb2.b) / 2);
        return { r, g, b };
    };
    
    const mixSubtractive = (rgb1, rgb2) => {
        const cmy1 = { c: 1 - rgb1.r / 255, m: 1 - rgb1.g / 255, y: 1 - rgb1.b / 255 };
        const cmy2 = { c: 1 - rgb2.r / 255, m: 1 - rgb2.g / 255, y: 1 - rgb2.b / 255 };
        
        // 물리적으로 더 정확한 혼합 방식으로 되돌립니다.
        const cmyResult = {
            c: cmy1.c + cmy2.c - cmy1.c * cmy2.c,
            m: cmy1.m + cmy2.m - cmy1.m * cmy2.m,
            y: cmy1.y + cmy2.y - cmy1.y * cmy2.y,
        };

        const r = Math.round((1 - cmyResult.c) * 255);
        const g = Math.round((1 - cmyResult.m) * 255);
        const b = Math.round((1 - cmyResult.y) * 255);
        return { r, g, b };
    };
    
    const getMixedColor = (hex1, hex2) => {
        const rgb1 = hexToRgb(hex1);
        const rgb2 = hexToRgb(hex2);
        let mixedRgb;
        if (mixingMode === 'additive') {
            mixedRgb = mixAdditive(rgb1, rgb2);
        } else {
            mixedRgb = mixSubtractive(rgb1, rgb2);
        }
        return rgbToHex(mixedRgb.r, mixedRgb.g, mixedRgb.b);
    };

    // --- UI 업데이트 함수 ---
    const updateUI = () => {
        // 모드 버튼 활성화 스타일
        mixingModeBtns.forEach(btn => btn.classList.toggle('active', btn.id === `mode-${mixingMode}`));
        gameModeBtns.forEach(btn => btn.classList.toggle('active', btn.id === `mode-${gameMode}`));
        
        // 혼합 모드 텍스트 업데이트
        mixingModeDisplay.textContent = mixingMode === 'subtractive' ? '🎨 물감 혼합 (감산 방식)' : '💡 빛의 혼합 (가산 방식)';

        // 색상 입력 활성화/비활성화
        color1Input.disabled = gameMode === 'quiz';
        color2Input.disabled = gameMode === 'quiz';
        
        resultArea.innerHTML = '';
        controlsArea.innerHTML = '';

        switch (gameMode) {
            case 'quiz':
                startQuiz();
                break;
            case 'custom':
                setupCustomMode();
                break;
            case 'test':
                setupTestMode();
                break;
        }
    };

    const updateColorDisplay = (hex1, hex2) => {
        color1Box.style.backgroundColor = hex1;
        color1Hex.textContent = hex1;
        color1Input.value = hex1;
        
        color2Box.style.backgroundColor = hex2;
        color2Hex.textContent = hex2;
        color2Input.value = hex2;
    }

    // --- 게임 모드별 설정 함수 ---
    const startQuiz = () => {
        messageBar.textContent = "아래 5개의 보기 중 정답을 골라보세요!";
        const c1 = generateRandomColor();
        const c2 = generateRandomColor();
        updateColorDisplay(c1, c2);

        correctAnswerHex = getMixedColor(c1, c2);
        const options = generateQuizOptions(correctAnswerHex);

        let optionsHTML = '<div class="grid grid-cols-5 gap-2 sm:gap-4">';
        options.forEach(option => {
            optionsHTML += `
                <div class="option-box w-full aspect-square rounded-lg cursor-pointer border-2 border-gray-600 transition-transform duration-200"
                     style="background-color: ${option};"
                     data-color="${option}">
                </div>
            `;
        });
        optionsHTML += '</div>';
        resultArea.innerHTML = optionsHTML;
        
        controlsArea.innerHTML = '<button id="new-quiz-btn" class="w-full max-w-xs py-3 rounded-lg font-semibold text-lg transition-all duration-300 bg-indigo-600 hover:bg-indigo-700">새로운 문제</button>';
    };
    
    const setupCustomMode = () => {
        messageBar.textContent = "두 색상을 고른 후 '문제 만들기' 버튼을 누르세요.";
        controlsArea.innerHTML = '<button id="create-quiz-btn" class="w-full max-w-xs py-3 rounded-lg font-semibold text-lg transition-all duration-300 bg-indigo-600 hover:bg-indigo-700">문제 만들기</button>';
    };

    const setupTestMode = () => {
        messageBar.textContent = "두 색상을 자유롭게 선택하여 혼합 결과를 확인하세요.";
        const mixedColor = getMixedColor(color1Input.value, color2Input.value);
        resultArea.innerHTML = `
            <div class="flex flex-col items-center">
                <div class="color-box-wrapper">
                    <div id="test-result-box" class="w-full h-full rounded-xl border-4 border-gray-600" style="background-color: ${mixedColor};"></div>
                </div>
                <div id="test-result-hex" class="hex-code text-sm font-mono mt-2 bg-gray-700 px-2 py-1 rounded">${mixedColor}</div>
            </div>
        `;
    };

    // --- 퀴즈 관련 함수 ---
    const generateQuizOptions = (correctColor) => {
        let options = new Set([correctColor]);
        const correctRgb = hexToRgb(correctColor);

        while (options.size < 5) {
            const randomChoice = Math.random();
            let distractorRgb;

            if (randomChoice < 0.5) { // 정답과 비슷한 색
                distractorRgb = {
                    r: Math.max(0, Math.min(255, correctRgb.r + (Math.random() - 0.5) * 80)),
                    g: Math.max(0, Math.min(255, correctRgb.g + (Math.random() - 0.5) * 80)),
                    b: Math.max(0, Math.min(255, correctRgb.b + (Math.random() - 0.5) * 80))
                };
            } else { // 랜덤 색
                 distractorRgb = hexToRgb(generateRandomColor());
            }
            options.add(rgbToHex(Math.round(distractorRgb.r), Math.round(distractorRgb.g), Math.round(distractorRgb.b)));
        }

        return Array.from(options).sort(() => Math.random() - 0.5); // 섞기
    };

    const checkAnswer = (selectedColor) => {
        resultArea.querySelectorAll('.option-box').forEach(box => {
            box.style.cursor = 'default';
            box.style.opacity = '0.5';
            if (box.dataset.color === correctAnswerHex) {
                box.style.opacity = '1';
                box.style.border = '4px solid #34D399'; // 정답 녹색 테두리
                box.style.transform = 'scale(1.1)';
            }
        });

        if (selectedColor === correctAnswerHex) {
            messageBar.textContent = "정답입니다! 🎉";
            messageBar.style.color = '#34D399';
        } else {
            messageBar.textContent = `틀렸습니다. 정답은 오른쪽입니다.`;
            messageBar.style.color = '#F87171';
        }
    };
    
    // --- 이벤트 리스너 ---
    mixingModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            mixingMode = btn.id === 'mode-subtractive' ? 'subtractive' : 'additive';
            updateUI();
        });
    });

    gameModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            gameMode = btn.id.split('-')[1];
            updateUI();
        });
    });

    color1Input.addEventListener('input', (e) => {
        updateColorDisplay(e.target.value, color2Input.value);
        if (gameMode === 'test') setupTestMode();
    });

    color2Input.addEventListener('input', (e) => {
        updateColorDisplay(color1Input.value, e.target.value);
        if (gameMode === 'test') setupTestMode();
    });
    
    controlsArea.addEventListener('click', (e) => {
        if(e.target.id === 'new-quiz-btn') startQuiz();
        if(e.target.id === 'create-quiz-btn') {
            messageBar.textContent = "문제가 생성되었습니다! 친구에게 풀어보라고 하세요.";
            correctAnswerHex = getMixedColor(color1Input.value, color2Input.value);
            const options = generateQuizOptions(correctAnswerHex);
            
            let optionsHTML = '<div class="grid grid-cols-5 gap-2 sm:gap-4">';
            options.forEach(option => {
                optionsHTML += `
                    <div class="option-box w-full aspect-square rounded-lg cursor-pointer border-2 border-gray-600 transition-transform duration-200"
                         style="background-color: ${option};"
                         data-color="${option}">
                    </div>
                `;
            });
            optionsHTML += '</div>';
            resultArea.innerHTML = optionsHTML;
        }
    });

    resultArea.addEventListener('click', (e) => {
        if (e.target.classList.contains('option-box')) {
            const selectedColor = e.target.dataset.color;
            checkAnswer(selectedColor);
        }
    });


    // --- 초기화 ---
    updateUI();
});
