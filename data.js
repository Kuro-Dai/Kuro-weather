/* 전국 물때 · 날씨 — 데이터
 * 기준일: 2026-12-30(수) · 음력 11/22
 * 출처: 국립해양조사원(KHOA) 조석예보 예보지점 + 기상청 단기·해상예보 + 조위관측소 실측 수온(12/29)
 * 2026-12-29 교차 검증 완료 19곳 전체(verified: true)
 */
window.TIDE_DATA = {
  date: '2026-12-30',
  dateLabel: '12/30(수)',
  weekday: '수',
  lunar: '음 11/22',
  updatedLabel: '2026-12-29 22:00 조회',
  /* assets/icons.webp (448×164) 아틀라스 좌표 [x, y, w, h] — 쿠로의 포구 마을 도트 물고기 재사용 */
  atlas: {
    ureok: [146, 2, 46, 30],
    bolrak: [102, 2, 42, 28],
    gamseongdom: [194, 2, 48, 32],
    hakkkongchi: [346, 2, 58, 15],
    borimyeol: [2, 37, 52, 24],
    squid: [174, 37, 36, 35]
  },
  harbors: [
    /* ===== 동해 (8물때식) ===== */
    {
      id: 'jumunjin', name: '강릉 주문진항', short: '강릉 주문진', region: '강원 강릉',
      sea: '동해', cho: '8물때식', ref: '사천진항 기준',
      verified: true, mul: 14, cha: 19,
      extremes: [
        { type: 'low', t: '01:27', cm: 18 },
        { type: 'high', t: '06:52', cm: 29 },
        { type: 'low', t: '14:17', cm: 10 },
        { type: 'high', t: '20:53', cm: 26 }
      ],
      sunrise: '07:39', sunset: '17:14', weather: '맑다 오후 구름많음',
      water: '10.9℃', wave: '1.0~2.0m', wind: '6~12m/s', temp: '-2~8℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'borimyeol', label: '가자미' }
      ],
      summary: '물때보다 파도·바람이 변수! 내항 석축 위주로 보세요',
      warn: [
        '동해중부 먼바다 풍랑주의보 (30일 오전 해제 예고)',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)',
        '외방파제 TTP 출입통제 안내 · 현장 안내판 우선 확인'
      ],
      rec: [
        '새벽·밤 내항 석축 · 가로등 밑 우럭·볼락 (지그헤드 1~3g)',
        '낮 신리천 하구 모래바닥 가자미 원투 (청갯지렁이)',
        '기온 -2~8℃ · 바람 6~12m/s · 방한복·미끄럼 방지화 필수'
      ]
    },
    {
      id: 'sokcho', name: '속초항', short: '속초', region: '강원 속초',
      sea: '동해', cho: '8물때식', ref: '속초 기준',
      verified: true, mul: 14, cha: 20,
      extremes: [
        { type: 'low', t: '01:35', cm: 8 },
        { type: 'high', t: '07:06', cm: 20 },
        { type: 'low', t: '14:16', cm: 0 },
        { type: 'high', t: '20:50', cm: 17 }
      ],
      sunrise: '07:42', sunset: '17:14', weather: '맑다 오후 흐림',
      water: '11.0℃', wave: '1.0~2.0m', wind: '6~12m/s', temp: '-2~6℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'borimyeol', label: '가자미' }
      ],
      summary: '조차 20cm 조금 물때 — 파도·바람이 변수, 내항 석축 위주로',
      warn: [
        '동해중부 바깥먼바다 풍랑주의보 · 앞바다 파고 1~2m (30일 00시 기준)',
        '속초항 북방파제·신수로 방파제 TTP 출입통제 (항만법 · 과태료 100만원 이하)',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31) · 강원 동해안 건조주의보'
      ],
      rec: [
        '초들물~만조(07:06) 전후 내항 석축·방파제 우럭·볼락 (지그헤드 1~3g)',
        '낮 모래바닥 원투로 가자미 (청갯지렁이 · 봉돌 15~30호)',
        '기온 -2~6℃ · 바람 6~12m/s · 방한복·미끄럼 방지화 필수'
      ]
    },
    {
      id: 'mukho', name: '묵호항', short: '묵호', region: '강원 동해',
      sea: '동해', cho: '8물때식', ref: '묵호 기준',
      verified: true, mul: 14, cha: 17,
      extremes: [
        { type: 'low', t: '01:39', cm: 13 },
        { type: 'high', t: '07:14', cm: 24 },
        { type: 'low', t: '14:25', cm: 7 },
        { type: 'high', t: '20:54', cm: 21 }
      ],
      sunrise: '07:38', sunset: '17:14', weather: '구름많다 오후 흐림',
      water: '10.8℃', wave: '1.0~2.0m', wind: '6~12m/s', temp: '0~8℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'hakkkongchi', label: '학꽁치' }
      ],
      summary: '조차 17cm 조금 물때 — 묵호는 내항 석축에서 볼락·우럭 승부',
      warn: [
        '동해중부 바깥먼바다 풍랑주의보 · 앞바다 파고 1~2m (30일 00시 기준)',
        '묵호항 북방파제 일부(약 950m)·부곡동 제2준설토투기장 호안 TTP 출입통제',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31) · 강원 동해안 건조주의보'
      ],
      rec: [
        '만조 전후(07:14·20:54) 내항 석축·방파제 볼락 (지그헤드 1~3g)',
        '낮 내항·선착장 학꽁치 찌낚시 · 우럭 지그헤드 공략',
        '기온 0~8℃ · 바람 6~12m/s · 방한복·구명조끼 필수'
      ]
    },
    {
      id: 'hupo', name: '후포항', short: '후포', region: '경북 울진',
      sea: '동해', cho: '8물때식', ref: '후포 기준',
      verified: true, mul: 14, cha: 13,
      extremes: [
        { type: 'low', t: '01:49', cm: 12 },
        { type: 'high', t: '07:28', cm: 19 },
        { type: 'low', t: '14:59', cm: 6 },
        { type: 'high', t: '21:29', cm: 17 }
      ],
      sunrise: '07:34', sunset: '17:15', weather: '구름많다 오후 흐림',
      water: '14.2℃', wave: '0.5~1.5m', wind: '4~10m/s', temp: '-3~9℃',
      fish: [
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'hakkkongchi', label: '학꽁치' },
        { icon: 'gamseongdom', label: '감성돔 25+' }
      ],
      summary: '조차 13cm 조금 물때 — 수온 14℃대, 볼락·학꽁치 노려볼 만해요',
      warn: [
        '후포항 동방파제·남방사제 TTP 출입통제 (울진해경 · 과태료 100만원 이하)',
        '울진평지 건조주의보 · 해상 풍랑특보 없음 · 앞바다 파고 0.5~1.5m',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '초들물·만조 전후(07:28·21:29) 내항 방파제 볼락 (지그헤드 1~3g)',
        '낮 학꽁치 찌낚시 · 해질녘 감성돔 밑밥 공략',
        '기온 -3~9℃ · 바람 4~10m/s · 방한복·미끄럼 방지화 필수'
      ]
    },
    {
      id: 'guryongpo', name: '구룡포항', short: '구룡포', region: '경북 포항',
      sea: '동해', cho: '8물때식', ref: '구룡포항 기준',
      verified: true, mul: 14, cha: 10,
      extremes: [
        { type: 'low', t: '02:59', cm: 0 },
        { type: 'high', t: '08:27', cm: 5 },
        { type: 'low', t: '15:56', cm: -5 },
        { type: 'high', t: '22:10', cm: 3 }
      ],
      sunrise: '07:31', sunset: '17:16', weather: '맑다 오후 구름많음',
      water: '12.2℃', wave: '0.5~1.5m', wind: '4~10m/s', temp: '-4~7℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'borimyeol', label: '가자미' }
      ],
      summary: '조차 10cm 초조금 물때 — 파고 0.5~1.5m, 바람만 피하면 한 자리',
      warn: [
        '동해남부북쪽 바깥먼바다 풍랑주의보 · 앞바다 파고 0.5~1.5m',
        '구룡포항 남방파제 TTP 533m·북방파제 TTP 낚시통제구역',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '만조 전후(08:27·22:10) 내항 방파제 우럭·볼락 (지그헤드 1~3g)',
        '낮 항내 모래바닥 가자미 원투 (참가자미·기름가자미 · 문치가자미는 방생)',
        '기온 -4~7℃ · 바람 4~10m/s · 방한복·구명조끼 필수'
      ]
    },
    {
      id: 'bangeojin', name: '방어진항', short: '방어진', region: '울산 동구',
      sea: '동해', cho: '8물때식', ref: '울산 기준 (4km)',
      verified: true, mul: 14, cha: 34,
      extremes: [
        { type: 'high', t: '00:08', cm: 42 },
        { type: 'low', t: '05:51', cm: 16 },
        { type: 'high', t: '11:59', cm: 43 },
        { type: 'low', t: '18:01', cm: 9 }
      ],
      sunrise: '07:31', sunset: '17:19', weather: '맑다 구름많음',
      water: '14.4℃', wave: '0.5~1.5m', wind: '4~10m/s', temp: '-4~8℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'gamseongdom', label: '감성돔 25+' }
      ],
      summary: '조차 34cm 조금 물때 — 수온 14℃대, 방어진 감성돔·우럭 시즌',
      warn: [
        '방어진항 남·북방파제 외측 TTP 출입통제 (울산해경 · 과태료 100만원 이하)',
        '해상 풍랑특보 없음 · 앞바다 파고 0.5~1.5m · 수온 14℃대',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '만조 전후(00:08·11:59) 슬도·남방파제 안전로 우럭·볼락',
        '감성돔은 밑밥 + 3~5g 싱커로 방파제 공략',
        '기온 -4~8℃ · 바람 4~10m/s · 방한복·구명조끼 필수'
      ]
    },

    /* ===== 서해 (7물때식) ===== */
    {
      id: 'sinjindo', name: '태안 신진도항', short: '태안 신진도', region: '충남 태안',
      sea: '서해', cho: '7물때식', ref: '안흥 기준',
      verified: true, mul: 13, cha: 451,
      extremes: [
        { type: 'low', t: '02:27', cm: 111 },
        { type: 'high', t: '08:18', cm: 529 },
        { type: 'low', t: '14:32', cm: 117 },
        { type: 'high', t: '20:41', cm: 562 }
      ],
      sunrise: '07:47', sunset: '17:28', weather: '구름많음',
      water: '9.8℃', wave: '0.5~1.0m', wind: '3~8m/s', temp: '-1~6℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'borimyeol', label: '광어 35+' },
        { icon: 'hakkkongchi', label: '학꽁치' }
      ],
      summary: '조차 451cm 큰 물때! 초들물·만조 전후 우럭·광어 유리해요',
      warn: [
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)',
        '신진도·마도 방파제 TTP 출입통제 (과태료 100만원 이하)',
        '들물 고립 주의 · 구명조끼·방한 장비 필수'
      ],
      rec: [
        '오전 만조(08:18) 전후 외항 바닥층 우럭·광어 공략',
        '지그헤드 3인치 웜 · 30~40g 봉돌 추천',
        '바람 3~8m/s · 내항 석축 가벼운 학꽁치 찌낚시도 좋아요'
      ]
    },
    {
      id: 'incheon', name: '인천 연안부두', short: '인천 연안', region: '인천 중구',
      sea: '서해', cho: '7물때식', ref: '인천 기준',
      verified: true, mul: 13, cha: 639,
      extremes: [
        { type: 'low', t: '03:19', cm: 121 },
        { type: 'high', t: '09:16', cm: 732 },
        { type: 'low', t: '15:28', cm: 122 },
        { type: 'high', t: '21:36', cm: 760 }
      ],
      sunrise: '07:47', sunset: '17:24', weather: '맑다 구름많음',
      water: '5.9℃', wave: '0.5~1.0m', wind: '3~8m/s', temp: '-5~5℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'borimyeol', label: '광어 35+' },
        { icon: 'gamseongdom', label: '감성돔 25+' }
      ],
      summary: '조차 639cm 대물때! 인천은 만조 전후 2시간이 승부처예요',
      warn: [
        '연안부두 잔교·부두는 항만시설 — 낚시 자제, 배 타고 나가는 곳',
        '인천 남항 국제여객터미널 외곽방파제 TTP 통제구역 (과태료 100만원 이하)',
        '조차 639cm 대물때 · 밀물 고립 주의 · 금어기: 쥐노래미(~12/31)·문치가자미(~1/31)'
      ],
      rec: [
        '오전 만조(09:16) 전후 연안부두 유어선 승선 우럭·광어',
        '광어 루어·우럭 지그헤드 (3인치 웜 · 30~40g 봉돌)',
        '기온 -5~5℃ · 바람 3~8m/s · 방한복·구명조끼 필수'
      ]
    },
    {
      id: 'gungpyeong', name: '화성 궁평항', short: '화성 궁평', region: '경기 화성',
      sea: '서해', cho: '7물때식', ref: '궁평항 기준',
      verified: true, mul: 13, cha: 599,
      extremes: [
        { type: 'low', t: '03:08', cm: 124 },
        { type: 'high', t: '09:02', cm: 691 },
        { type: 'low', t: '15:16', cm: 125 },
        { type: 'high', t: '21:21', cm: 723 }
      ],
      sunrise: '07:46', sunset: '17:24', weather: '구름많음',
      water: '4.4℃', wave: '0.5~1.0m', wind: '3~8m/s', temp: '-3~5℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'borimyeol', label: '광어 35+' },
        { icon: 'gamseongdom', label: '감성돔 25+' }
      ],
      summary: '조차 599cm 큰 물때 — 피싱피어 폐쇄, 방파제 제한 안내부터 확인',
      warn: [
        '궁평항 피싱피어 전 구간 폐쇄 (화성시 공고 · 2026-08-10~)',
        '궁평항 방파제 낚시 제한 안내 · 선착장·방파제 연안사고 위험구역',
        '조차 599cm 큰 물때 · 밀물 고립 주의 · 금어기: 쥐노래미(~12/31)·문치가자미(~1/31)'
      ],
      rec: [
        '오전 만조(09:02) 전후 허용 구간에서 우럭·광어 루어',
        '감성돔은 밑밥·생미끼, 3~5g 싱커로 방파제 안쪽 공략',
        '기온 -3~5℃ · 바람 3~8m/s · 방한복 필수'
      ]
    },
    {
      id: 'ocheon', name: '보령 오천항', short: '보령 오천', region: '충남 보령',
      sea: '서해', cho: '7물때식', ref: '보령 기준 (5km)',
      verified: true, mul: 13, cha: 496,
      extremes: [
        { type: 'low', t: '02:25', cm: 125 },
        { type: 'high', t: '07:50', cm: 591 },
        { type: 'low', t: '14:30', cm: 140 },
        { type: 'high', t: '20:13', cm: 621 }
      ],
      sunrise: '07:45', sunset: '17:28', weather: '흐림',
      water: '9.0℃', wave: '0.5~1.0m', wind: '3~8m/s', temp: '-3~6℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'borimyeol', label: '광어 35+' },
        { icon: 'gamseongdom', label: '감성돔 25+' }
      ],
      summary: '조차 496cm 큰 물때 — 초들물·만조 전후 우럭·광어 노려보세요',
      warn: [
        '방파제 TTP 출입 금지 (해경 권고) · 현장 안내판 우선',
        '조차 496cm 큰 물때 · 밀물 고립 주의',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '오전 만조(07:50) 전후 방파제 우럭·광어 (지그헤드 3인치 웜)',
        '초들물 시간대 감성돔 밑밥·생미끼 공략',
        '기온 -3~6℃ · 바람 3~8m/s · 방한복·구명조끼 필수'
      ]
    },
    {
      id: 'bieung', name: '군산 비응항', short: '군산 비응', region: '전북 군산',
      sea: '서해', cho: '7물때식', ref: '군산 기준 (5km)',
      verified: true, mul: 13, cha: 479,
      extremes: [
        { type: 'low', t: '02:00', cm: 108 },
        { type: 'high', t: '07:35', cm: 560 },
        { type: 'low', t: '14:07', cm: 115 },
        { type: 'high', t: '20:00', cm: 587 }
      ],
      sunrise: '07:44', sunset: '17:29', weather: '구름많다 오후 흐림',
      water: '7.0℃', wave: '0.5m', wind: '5~8m/s', temp: '-3~7℃',
      fish: [
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'borimyeol', label: '광어 35+' },
        { icon: 'gamseongdom', label: '감성돔 25+' }
      ],
      summary: '조차 479cm 큰 물때 — 만조 전후 우럭·광어, 바람 5~8m/s 주의',
      warn: [
        '군산항 남방파제 일원 4개소 TTP 출입통제 (연중 · 과태료 100만원 이하)',
        '조차 479cm 큰 물때 · 밀물 고립 주의',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '오전 만조(07:35) 전후 방파제 우럭·광어 (지그헤드·웜)',
        '감성돔 밑밥 공략 · 바람 5~8m/s 강할 땐 방파제 자제',
        '기온 -3~7℃ · 방한복·구명조끼 필수'
      ]
    },
    {
      id: 'mokpo', name: '목포항', short: '목포', region: '전남 목포',
      sea: '서해', cho: '7물때식', ref: '목포 기준',
      verified: true, mul: 13, cha: 343,
      extremes: [
        { type: 'high', t: '06:41', cm: 368 },
        { type: 'low', t: '11:44', cm: 52 },
        { type: 'high', t: '19:12', cm: 395 }
      ],
      sunrise: '07:41', sunset: '17:32', weather: '흐림',
      water: '9.5℃', wave: '0.5m', wind: '5~8m/s', temp: '-2~8℃',
      fish: [
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'ureok', label: '우럭 23+' },
        { icon: 'borimyeol', label: '광어 35+' }
      ],
      summary: '조차 343cm · 하루 한 번 간조 — 만조 전후 감성돔·우럭 승부',
      warn: [
        '목포 북항 외방파제 TTP 통제구역 (목포해양수산청 고시)',
        '하루 한 번 간조(11:44) 일조부등 · 갯벌·갯바위 고립 주의',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '만조 전후(06:41·19:12) 방파제 감성돔 밑밥·생미끼',
        '우럭·광어는 지그헤드 2~4g과 웜으로 바닥층 공략',
        '기온 -2~8℃ · 바람 5~8m/s · 방한복·구명조끼 필수'
      ]
    },

    /* ===== 남해 (8물때식) ===== */
    {
      id: 'gujora', name: '거제 구조라항', short: '거제 구조라', region: '경남 거제',
      sea: '남해', cho: '8물때식', ref: '거제도 기준 +1분',
      verified: true, mul: 14, cha: 120,
      extremes: [
        { type: 'high', t: '01:03', cm: 139 },
        { type: 'low', t: '06:49', cm: 33 },
        { type: 'high', t: '13:14', cm: 153 },
        { type: 'low', t: '19:21', cm: 37 }
      ],
      sunrise: '07:32', sunset: '17:23', weather: '맑다 오전 구름많음',
      water: '13.9℃', wave: '0.5m', wind: '3~7m/s', temp: '-2~8℃',
      fish: [
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'squid', label: '호래기' }
      ],
      summary: '만조 전후 볼락·호래기 유리! 감성돔은 밑밥으로 공략하세요',
      warn: [
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)',
        '남방파제 차량 통제 · 도보 진입 (유지보수 안내판 우선 확인)',
        '지세포항 외방파제 TTP 출입통제 안내'
      ],
      rec: [
        '초들물·만조 전후(01:03·13:14) 볼락·호래기 공략',
        '감성돔은 밑밥 + 3~5g 싱커로 방파제·갯바위 공략',
        '기온 -2~8℃ · 바람 3~7m/s · 방한복·방수화 챙기기'
      ]
    },
    {
      id: 'songjeong', name: '부산 송정항', short: '부산 송정', region: '부산 해운대',
      sea: '남해', cho: '8물때식', ref: '부산·해운대 기준',
      verified: true, mul: 14, cha: 77,
      extremes: [
        { type: 'high', t: '00:51', cm: 93 },
        { type: 'low', t: '06:39', cm: 24 },
        { type: 'high', t: '12:54', cm: 100 },
        { type: 'low', t: '19:00', cm: 23 }
      ],
      sunrise: '07:32', sunset: '17:21', weather: '맑다 오전 구름많음',
      water: '14.0℃', wave: '0.5~1.0m', wind: '3~7m/s', temp: '0~9℃',
      fish: [
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'hakkkongchi', label: '학꽁치' }
      ],
      summary: '조차 77cm 잔물때! 만조 전후 갯바위·방파제 감성돔을 노려보세요',
      warn: [
        '송정해수욕장 백사장 낚시 금지 (과태료 5만원)',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)',
        '청사포·마린시티 TTP 출입통제 안내'
      ],
      rec: [
        '만조 전후(00:51·12:54) 갯바위·방파제 감성돔·볼락',
        '감성돔은 밑밥·생미끼, 볼락은 지그헤드 2~4g',
        '낮 학꽁치 찌낚시 · 기온 0~9℃ 방한 준비'
      ]
    },
    {
      id: 'dara', name: '통영 달아항', short: '통영 달아', region: '경남 통영',
      sea: '남해', cho: '8물때식', ref: '통영 기준 (7km)',
      verified: true, mul: 14, cha: 155,
      extremes: [
        { type: 'high', t: '01:14', cm: 194 },
        { type: 'low', t: '07:05', cm: 59 },
        { type: 'high', t: '13:30', cm: 214 },
        { type: 'low', t: '19:40', cm: 69 }
      ],
      sunrise: '07:33', sunset: '17:24', weather: '맑다 오후 흐림',
      water: '10.5℃', wave: '0.5m', wind: '2~6m/s', temp: '0~7℃',
      fish: [
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'squid', label: '호래기' }
      ],
      summary: '조차 155cm — 밤 가로등 밑 호래기·볼락, 만조 전후 감성돔',
      warn: [
        '2025년 방파제 연장·부잔교 교체 — 현장 낚시금지 표지·가능 구간 확인',
        '해상 풍랑특보 없음 · 앞바다 파고 0.5m · 조차 155cm',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '초들물·만조 전후(01:14·13:30) 볼락·호래기 (지그헤드 2~4g)',
        '감성돔은 밑밥 + 3~5g 싱커로 방파제·갯바위 공략',
        '기온 0~7℃ · 바람 2~6m/s · 방한복·방수화 챙기기'
      ]
    },
    {
      id: 'mijo', name: '남해 미조항', short: '남해 미조', region: '경남 남해',
      sea: '남해', cho: '8물때식', ref: '미조항 기준',
      verified: true, mul: 14, cha: 176,
      extremes: [
        { type: 'high', t: '01:17', cm: 217 },
        { type: 'low', t: '07:12', cm: 63 },
        { type: 'high', t: '13:34', cm: 239 },
        { type: 'low', t: '19:50', cm: 74 }
      ],
      sunrise: '07:35', sunset: '17:26', weather: '구름많다 오후 흐림',
      water: '11.0℃', wave: '0.5~1.0m', wind: '2~7m/s', temp: '-2~8℃',
      fish: [
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'squid', label: '호래기' }
      ],
      summary: '조차 176cm — 북항 내항 위주, 남항 방파제 통제구역 확인하세요',
      warn: [
        '미조남항 동·서편 방파제·TTP·해상산책로 낚시통제구역 (남해군 고시)',
        '미조항 남방파제 TTP 외벽 출입통제 (항만법 · 과태료 100만원 이하)',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '만조 전후(01:17·13:34) 미조북항 내항에서 감성돔·볼락',
        '야간 무늬오징어 에깅 (3.0호 에기) · 볼락 지그헤드 2~4g',
        '기온 -2~8℃ · 방한복·미끄럼 방지화 필수'
      ]
    },
    {
      id: 'angol', name: '진해 안골항', short: '진해 안골', region: '경남 창원',
      sea: '남해', cho: '8물때식', ref: '진해 기준',
      verified: true, mul: 14, cha: 119,
      extremes: [
        { type: 'high', t: '01:16', cm: 136 },
        { type: 'low', t: '06:48', cm: 26 },
        { type: 'high', t: '13:18', cm: 145 },
        { type: 'low', t: '19:14', cm: 30 }
      ],
      sunrise: '07:33', sunset: '17:22', weather: '맑다 오후 구름많음',
      water: '10.1℃', wave: '0.5m', wind: '2~6m/s', temp: '-2~7℃',
      fish: [
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'ureok', label: '우럭 23+' }
      ],
      summary: '조차 119cm — 만조 전후 감성돔·볼락, 굴 양식장 포구',
      warn: [
        '진해 명동 마리나 방파제·우도 보도교 낚시통제구역 (창원시 고시)',
        '부산신항 동·서방파제 출입통제 (창원해경) · 현장 표지 우선',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '만조 전후(01:16·13:18) 안골포 방파제 감성돔·볼락',
        '감성돔 릴찌·밑밥, 볼락 지그헤드 2~4g, 우럭 석축 틈',
        '기온 -2~7℃ · 바람 2~6m/s · 방한복·구명조끼 필수'
      ]
    },
    {
      id: 'wonjeon', name: '마산 원전항', short: '마산 원전', region: '경남 창원',
      sea: '남해', cho: '8물때식', ref: '마산 기준',
      verified: true, mul: 14, cha: 118,
      extremes: [
        { type: 'high', t: '01:26', cm: 132 },
        { type: 'low', t: '06:55', cm: 27 },
        { type: 'high', t: '13:32', cm: 145 },
        { type: 'low', t: '19:18', cm: 30 }
      ],
      sunrise: '07:33', sunset: '17:22', weather: '맑다 오후 구름많음',
      water: '10.1℃', wave: '0.5m', wind: '2~6m/s', temp: '-2~7℃',
      fish: [
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'ureok', label: '우럭 23+' }
      ],
      summary: '조차 118cm — 큰방파제 공사 구간 피해 허용 구간에서 승부',
      warn: [
        '원전항 큰방파제 보강공사 — 초입~중간까지만 이용, 등대 쪽 출입통제 (~2027-02-28)',
        '원전수협 마산지소앞 사망사고 발생구역 · 방파제·갯바위 구명조끼 필수',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '만조 전후(01:26·13:32) 볼락·감성돔 (지그헤드 2~4g·밑밥)',
        '공사로 막힌 구간 대신 설진방파제·허용 구간 이용',
        '기온 -2~7℃ · 바람 2~6m/s · 방한복·방수화 챙기기'
      ]
    },
    {
      id: 'gukdong', name: '여수 국동항', short: '여수 국동', region: '전남 여수',
      sea: '남해', cho: '8물때식', ref: '여수 기준 (4km)',
      verified: true, mul: 14, cha: 194,
      extremes: [
        { type: 'high', t: '01:28', cm: 246 },
        { type: 'low', t: '07:23', cm: 78 },
        { type: 'high', t: '13:47', cm: 272 },
        { type: 'low', t: '19:59', cm: 88 }
      ],
      sunrise: '07:35', sunset: '17:27', weather: '흐림',
      water: '10.3℃', wave: '0.5m', wind: '5~8m/s', temp: '-2~8℃',
      fish: [
        { icon: 'gamseongdom', label: '감성돔 25+' },
        { icon: 'bolrak', label: '볼락 15+' },
        { icon: 'squid', label: '호래기' }
      ],
      summary: '조차 194cm — 외방파제 TTP 통제, 수변공원 피싱로드에서 만조 전후',
      warn: [
        '국동항 외방파제 TTP 출입통제 (여수해수청 · 과태료 100만원 이하)',
        '여수 신북항·여수항 방파제 TTP 통제 (2025-10~) · 수변공원 피싱로드 석축 이용',
        '금어기: 쥐노래미(~12/31) · 문치가자미(~1/31)'
      ],
      rec: [
        '만조 전후(01:28·13:47) 국동 수변공원 피싱로드에서 감성돔·볼락',
        '호래기·무늬오징어 야간 채낚기·에깅 (3.0호 에기)',
        '기온 -2~8℃ · 바람 5~8m/s · 방한복 필수'
      ]
    }
  ]
};
