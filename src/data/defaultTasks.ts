import { StageDefinition, TaskItem } from '../types/workflow';

export const STAGES: StageDefinition[] = [
  {
    id: 'pre-check',
    code: 'A',
    label: '사전 확인',
    shortDescription: '거래 시작 전 사업자 역할과 기본 거래 조건 점검',
  },
  {
    id: 'purchase',
    code: 'B',
    label: '브랜드사 매입',
    shortDescription: '공급 조건 확정, 발주, 납품 일정 및 매입 증빙 확인',
  },
  {
    id: 'receiving-storage',
    code: 'C',
    label: '입고·재고 보관',
    shortDescription: '입고 수량·외관 검수, LOT·사용기한, 보관 및 재고 구분',
  },
  {
    id: 'outbound',
    code: 'D',
    label: '유통사 출고',
    shortDescription: '주문 접수, 출고 가능 여부 확인, 준비·인도 및 매출 증빙',
  },
];

function createDocId(taskId: string, index: number): string {
  return `${taskId}-doc-${index + 1}`;
}

function buildTemplateTask(
  id: string,
  stageId: TaskItem['stageId'],
  title: string,
  description: string,
  checklistItems: string[],
  documentNames: string[],
  recommendedTiming: string,
  caution?: string
): TaskItem {
  return {
    id,
    stageId,
    title,
    description,
    checklistItems,
    recommendedTiming,
    caution,
    dueDate: null,
    completed: false,
    documents: documentNames.map((name, index) => ({
      id: createDocId(id, index),
      name,
      checked: false,
    })),
    isTemplate: true,
  };
}

export function createDefaultTasks(): TaskItem[] {
  return [
    // A. 사전 확인
    buildTemplateTask(
      'template-A1',
      'pre-check',
      'A1. 사업자 역할 확인',
      '사업자가 단순 재판매를 수행하는지, 책임판매업 등록 등 추가 요건이 적용되는지 확인합니다.',
      [
        '국내 완제품 재판매 여부',
        '자체 브랜드 및 위탁 제조 여부',
        '수입 여부',
        '적용 인허가 확인',
      ],
      ['사업자등록 관련 자료', '관련 인허가 확인 자료(해당 시)'],
      '첫 거래 전.',
      '책임판매업 등록 필요 여부를 자동으로 판정하지 않습니다.'
    ),
    buildTemplateTask(
      'template-A2',
      'pre-check',
      'A2. 거래 기본 조건 확인',
      '브랜드사와 거래하기 위한 기본 조건을 점검합니다.',
      [
        '상품 범위',
        '공급가격',
        '결제조건',
        '납품 방식',
        '반품 및 불량 처리 조건',
      ],
      ['거래조건 확인서'],
      '첫 발주 전.'
    ),

    // B. 브랜드사 매입
    buildTemplateTask(
      'template-B1',
      'purchase',
      'B1. 거래 조건 확정',
      '브랜드사와 공급 조건을 최종 확인합니다.',
      [
        '공급가격',
        '최소주문수량(MOQ)',
        '결제조건',
        '반품조건',
        '납기',
      ],
      ['공급계약서 또는 거래조건 확인서'],
      '발주 전.'
    ),
    buildTemplateTask(
      'template-B2',
      'purchase',
      'B2. 발주 진행',
      '매입할 상품의 품목과 수량을 확정하고 브랜드사에 발주합니다.',
      [
        '상품명',
        '상품 규격',
        '발주 수량',
        '납품 요청일',
      ],
      ['발주서(PO)'],
      '납품 요청 전.'
    ),
    buildTemplateTask(
      'template-B3',
      'purchase',
      'B3. 납품 일정 확정',
      '브랜드사와 물품 배송 일정을 확인합니다.',
      [
        '납품 예정일',
        '배송 장소',
        '운송비 부담 주체',
        '창고 수령 방식',
      ],
      ['발주확인서 또는 납품예정 안내'],
      '입고 전.'
    ),
    buildTemplateTask(
      'template-B4',
      'purchase',
      'B4. 매입 증빙 확인',
      '실제 매입 내역과 거래 증빙을 확인합니다.',
      [
        '공급 품목과 수량',
        '거래금액',
        '거래명세',
        '매입 세금계산서 수취 여부',
      ],
      ['거래명세서', '매입 세금계산서'],
      '실제 공급시기 및 관련 세무 일정에 따라.',
      '세금계산서 발급일을 일률적으로 자동 지정하지 않습니다.'
    ),

    // C. 입고·재고 보관
    buildTemplateTask(
      'template-C1',
      'receiving-storage',
      'C1. 입고 수량 확인',
      '실제 도착한 상품과 발주 내용을 비교합니다.',
      [
        '품목',
        '규격',
        '발주 수량',
        '실제 입고 수량',
        '수량 차이',
      ],
      ['발주서', '거래명세서', '입고 확인서'],
      '입고 시.'
    ),
    buildTemplateTask(
      'template-C2',
      'receiving-storage',
      'C2. 외관·포장 검수',
      '운송 중 파손이나 상품 이상 여부를 점검합니다.',
      [
        '외부 포장 파손',
        '용기 누액',
        '상품 오염',
        '표시 상태',
      ],
      ['검수기록', '이상상품 기록'],
      '입고 검수 시.'
    ),
    buildTemplateTask(
      'template-C3',
      'receiving-storage',
      'C3. LOT·사용기한 확인',
      '제조번호와 사용기한 관련 표시를 확인합니다.',
      [
        '제조번호(LOT)',
        '사용기한 또는 관련 표시',
        '거래처별 잔여기한 요구조건',
        '표시 누락 및 이상 여부',
      ],
      ['LOT·사용기한 확인 기록'],
      '입고 검수 시.',
      '사용기한 자동 계산 및 품질 적합성 자동 판정 기능을 구현하지 않습니다.'
    ),
    buildTemplateTask(
      'template-C4',
      'receiving-storage',
      'C4. 보관 상태 확인',
      '상품 특성에 적합한 보관 환경과 보관 위치를 확인합니다.',
      [
        '제품별 보관 조건',
        '보관 위치',
        '파손 및 누액 위험',
        '이상상품 분리',
      ],
      ['보관기준', '창고 기록'],
      '입고 후 보관 시.'
    ),
    buildTemplateTask(
      'template-C5',
      'receiving-storage',
      'C5. 재고 관리',
      '출고 가능한 재고와 이상상품을 구분합니다.',
      [
        '정상 재고',
        '이상상품',
        '출고 가능 여부',
        '재고 확인 기록',
      ],
      ['재고 관리표'],
      '보관 중 수시 확인.',
      '이번 버전에는 실제 재고 수량 자동 계산 기능이 없습니다.'
    ),

    // D. 유통사 출고
    buildTemplateTask(
      'template-D1',
      'outbound',
      'D1. 주문 접수',
      '유통사의 발주 내용과 납품 조건을 확인합니다.',
      [
        '상품명',
        '주문 수량',
        '납품 예정일',
        '납품 장소',
        '거래 조건',
      ],
      ['매출 주문서'],
      '출고 전.'
    ),
    buildTemplateTask(
      'template-D2',
      'outbound',
      'D2. 출고 가능 여부 확인',
      '요청한 상품이 출고 가능한 상태인지 확인합니다.',
      [
        '가용 재고',
        '품목 및 수량',
        'LOT',
        '사용기한',
        '유통사 잔여기한 요구조건',
      ],
      ['재고 확인표'],
      '출고 지시 전.'
    ),
    buildTemplateTask(
      'template-D3',
      'outbound',
      'D3. 출고 준비',
      '출고할 상품을 선택하고 포장 및 배송을 준비합니다.',
      [
        '피킹 대상 상품',
        '출고 수량',
        '포장 상태',
        '출고 예정일',
      ],
      ['출고 지시서', '패킹리스트'],
      '출고 당일 또는 출고 준비 시.'
    ),
    buildTemplateTask(
      'template-D4',
      'outbound',
      'D4. 출고·인도 확인',
      '상품 발송과 인도 결과를 확인합니다.',
      [
        '실제 발송 여부',
        '출고 수량',
        '운송 정보',
        '납품 완료 여부',
      ],
      ['운송장', '납품 확인 기록'],
      '출고 및 납품 시.'
    ),
    buildTemplateTask(
      'template-D5',
      'outbound',
      'D5. 매출 증빙 확인',
      '유통사 납품 거래의 매출 증빙을 확인합니다.',
      [
        '실제 공급 내역',
        '거래명세',
        '매출 세금계산서 발급 여부',
      ],
      ['거래명세서', '매출 세금계산서'],
      '실제 공급시기 및 관련 세무 일정에 따라.',
      '세금계산서를 앱에서 직접 발행하지 않습니다.'
    ),
  ];
}
