        // DOM elementlari
        const passwordDisplay = document.getElementById('password');
        const lengthSlider = document.getElementById('lengthSlider');
        const lengthValue = document.getElementById('lengthValue');
        const uppercaseCheck = document.getElementById('uppercase');
        const lowercaseCheck = document.getElementById('lowercase');
        const numbersCheck = document.getElementById('numbers');
        const symbolsCheck = document.getElementById('symbols');
        const excludeCharsInput = document.getElementById('excludeChars');
        const noSimilarCheck = document.getElementById('noSimilar');

        // Belgilar to'plamlari
        const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        const LOWERCASE = 'abcdefghijkmnpqrstuvwxyz';
        const NUMBERS = '23456789';
        const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        // O'xshash belgilar
        const SIMILAR_CHARS = 'il1|0Oo';

        let passwordHistory = [];

        // Uzunlik slayderi
        lengthSlider.addEventListener('input', function() {
            lengthValue.textContent = this.value;
            generatePassword();
        });

        // Checkboxlar
        const checkboxes = [uppercaseCheck, lowercaseCheck, numbersCheck, symbolsCheck];
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', generatePassword);
        });

        excludeCharsInput.addEventListener('input', generatePassword);
        noSimilarCheck.addEventListener('change', generatePassword);

        // Parol yaratish
        function generatePassword() {
            let chars = '';
            
            if (uppercaseCheck.checked) chars += UPPERCASE;
            if (lowercaseCheck.checked) chars += LOWERCASE;
            if (numbersCheck.checked) chars += NUMBERS;
            if (symbolsCheck.checked) chars += SYMBOLS;

            if (chars === '') {
                passwordDisplay.textContent = 'Hech bo\'lmaganda bir variant tanlang!';
                updateStrength('');
                return '';
            }

            // Cheklanadigan belgilar
            let excludeChars = excludeCharsInput.value;
            if (noSimilarCheck.checked) {
                excludeChars += SIMILAR_CHARS;
            }

            if (excludeChars) {
                const excludeSet = new Set(excludeChars);
                chars = chars.split('').filter(c => !excludeSet.has(c)).join('');
            }

            if (chars === '') {
                passwordDisplay.textContent = 'Barcha belgilar cheklangan!';
                updateStrength('');
                return '';
            }

            const length = parseInt(lengthSlider.value);
            let password = '';
            
            // Har bir turdan kamida bitta belgi
            const selectedTypes = [];
            if (uppercaseCheck.checked) selectedTypes.push(UPPERCASE);
            if (lowercaseCheck.checked) selectedTypes.push(LOWERCASE);
            if (numbersCheck.checked) selectedTypes.push(NUMBERS);
            if (symbolsCheck.checked) selectedTypes.push(SYMBOLS);

            for (let i = 0; i < selectedTypes.length && i < length; i++) {
                let typeChars = selectedTypes[i];
                if (excludeChars) {
                    const excludeSet = new Set(excludeChars);
                    typeChars = typeChars.split('').filter(c => !excludeSet.has(c)).join('');
                }
                if (typeChars && typeChars.length > 0) {
                    const randomIndex = Math.floor(Math.random() * typeChars.length);
                    password += typeChars[randomIndex];
                }
            }

            // Qolgan belgilar
            for (let i = password.length; i < length; i++) {
                const randomIndex = Math.floor(Math.random() * chars.length);
                password += chars[randomIndex];
            }

            // Aralashtirish
            password = shuffleString(password);
            
            passwordDisplay.textContent = password;
            updateStrength(password);
            
            // Tarixga qo'shish
            addToHistory(password);
            
            return password;
        }

        // Stringni aralashtirish
        function shuffleString(str) {
            const array = str.split('');
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array.join('');
        }

        // Parol kuchliligi
        function updateStrength(password) {
            const strengthBar = document.getElementById('strengthBar');
            const strengthText = document.getElementById('strengthText');
            
            if (!password || password === '') {
                strengthBar.style.width = '0%';
                strengthText.textContent = 'Kuchlilik: -';
                return;
            }
            
            let score = 0;
            
            // Uzunlik
            if (password.length >= 8) score++;
            if (password.length >= 12) score++;
            if (password.length >= 16) score++;
            
            // Belgilar turlari
            if (/[A-Z]/.test(password)) score++;
            if (/[a-z]/.test(password)) score++;
            if (/[0-9]/.test(password)) score++;
            if (/[^A-Za-z0-9]/.test(password)) score++;
            
            const percentage = Math.min(100, (score / 7) * 100);
            strengthBar.style.width = percentage + '%';
            
            if (percentage < 30) {
                strengthBar.style.background = '#ff4757';
                strengthText.textContent = 'Kuchlilik: 🔴 Juda zaif';
                strengthText.style.color = '#ff4757';
            } else if (percentage < 50) {
                strengthBar.style.background = '#ffa502';
                strengthText.textContent = 'Kuchlilik: 🟠 Zaif';
                strengthText.style.color = '#ffa502';
            } else if (percentage < 70) {
                strengthBar.style.background = '#ffd32a';
                strengthText.textContent = 'Kuchlilik: 🟡 O\'rtacha';
                strengthText.style.color = '#ffd32a';
            } else if (percentage < 85) {
                strengthBar.style.background = '#7bed9f';
                strengthText.textContent = 'Kuchlilik: 🟢 Kuchli';
                strengthText.style.color = '#2ed573';
            } else {
                strengthBar.style.background = '#2ed573';
                strengthText.textContent = 'Kuchlilik: 🛡️ Juda kuchli';
                strengthText.style.color = '#2ed573';
            }
        }

        // Tarixga qo'shish
        function addToHistory(password) {
            if (!password || password.includes('tanlang') || password.includes('cheklangan')) return;
            
            passwordHistory.unshift(password);
            if (passwordHistory.length > 10) {
                passwordHistory.pop();
            }
            updateHistoryDisplay();
        }

        // Tarixni ko'rsatish
        function updateHistoryDisplay() {
            const historyList = document.getElementById('historyList');
            if (!historyList) return;
            
            historyList.innerHTML = '';
            
            passwordHistory.forEach((pwd, index) => {
                const div = document.createElement('div');
                div.className = 'history-item';
                const safePwd = pwd.replace(/'/g, "\\'").replace(/"/g, '&quot;');
                div.innerHTML = `
                    <span>${escapeHtml(pwd)}</span>
                    <button onclick="copyFromHistory('${safePwd}')">📋 Nusxa</button>
                `;
                historyList.appendChild(div);
            });
        }
        
        // HTML dan himoya
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // Tarixdan nusxa olish
        function copyFromHistory(password) {
            const decodedPwd = password.replace(/&quot;/g, '"').replace(/&#39;/g, "'");
            navigator.clipboard.writeText(decodedPwd).then(() => {
                showNotification('✅ Parol nusxalandi!');
            }).catch(() => {
                showNotification('❌ Nusxa olishda xatolik');
            });
        }

        // Tarixni tozalash
        function clearHistory() {
            passwordHistory = [];
            updateHistoryDisplay();
            showNotification('Tarix tozalandi');
        }

        // Parolni nusxa olish
        function copyPassword() {
            const password = passwordDisplay.textContent;
            if (password && password !== '************' && !password.includes('tanlang') && !password.includes('cheklangan')) {
                navigator.clipboard.writeText(password).then(() => {
                    showNotification('✅ Parol nusxalandi!');
                }).catch(() => {
                    showNotification('❌ Nusxa olishda xatolik');
                });
            } else {
                showNotification('Avval parol yarating!');
            }
        }

        // Bildirishnoma
        function showNotification(message) {
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification && notification.remove) {
                    notification.remove();
                }
            }, 2000);
        }

        // Sahifa yuklanganda
        window.addEventListener('DOMContentLoaded', () => {
            generatePassword();
        });