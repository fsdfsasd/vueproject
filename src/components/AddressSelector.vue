<template>
  <div class="address-selector">
    <label v-if="label" class="address-selector-label">{{ label }}</label>
    <div class="address-selector-row">
      <select 
        v-model="selectedProvince" 
        @change="onProvinceChange"
        class="address-select"
        :disabled="disabled"
      >
        <option value="">{{ provincePlaceholder }}</option>
        <option 
          v-for="province in provinces" 
          :key="province.code" 
          :value="province.code"
        >
          {{ province.name }}
        </option>
      </select>
      
      <select 
        v-model="selectedCity" 
        @change="onCityChange"
        class="address-select"
        :disabled="disabled || !selectedProvince"
      >
        <option value="">{{ cityPlaceholder }}</option>
        <option 
          v-for="city in cities" 
          :key="city.code" 
          :value="city.code"
        >
          {{ city.name }}
        </option>
      </select>
      
      <select 
        v-model="selectedDistrict" 
        @change="onDistrictChange"
        class="address-select"
        :disabled="disabled || !selectedCity"
      >
        <option value="">{{ districtPlaceholder }}</option>
        <option 
          v-for="district in districts" 
          :key="district.code" 
          :value="district.code"
        >
          {{ district.name }}
        </option>
      </select>
    </div>
    
    <div v-if="showDetailInput" class="address-detail-input">
      <input 
        type="text" 
        v-model="detailAddress"
        @input="onDetailChange"
        :placeholder="detailPlaceholder"
        :disabled="disabled"
        class="address-input"
      />
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'

export default {
  name: 'AddressSelector',
  props: {
    modelValue: {
      type: Object,
      default: () => ({
        province: '',
        city: '',
        district: '',
        detail: ''
      })
    },
    label: {
      type: String,
      default: ''
    },
    provincePlaceholder: {
      type: String,
      default: '请选择省份'
    },
    cityPlaceholder: {
      type: String,
      default: '请选择城市'
    },
    districtPlaceholder: {
      type: String,
      default: '请选择区县'
    },
    detailPlaceholder: {
      type: String,
      default: '请输入详细地址'
    },
    showDetailInput: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const selectedProvince = ref(props.modelValue.province || '')
    const selectedCity = ref(props.modelValue.city || '')
    const selectedDistrict = ref(props.modelValue.district || '')
    const detailAddress = ref(props.modelValue.detail || '')
    
    const provinces = ref([])
    const cities = ref([])
    const districts = ref([])
    
    // 模拟省市区数据
    const addressData = {
      provinces: [
        { code: '110000', name: '北京市' },
        { code: '120000', name: '天津市' },
        { code: '130000', name: '河北省' },
        { code: '140000', name: '山西省' },
        { code: '150000', name: '内蒙古自治区' },
        { code: '210000', name: '辽宁省' },
        { code: '220000', name: '吉林省' },
        { code: '230000', name: '黑龙江省' },
        { code: '310000', name: '上海市' },
        { code: '320000', name: '江苏省' },
        { code: '330000', name: '浙江省' },
        { code: '340000', name: '安徽省' },
        { code: '350000', name: '福建省' },
        { code: '360000', name: '江西省' },
        { code: '370000', name: '山东省' },
        { code: '410000', name: '河南省' },
        { code: '420000', name: '湖北省' },
        { code: '430000', name: '湖南省' },
        { code: '440000', name: '广东省' },
        { code: '450000', name: '广西壮族自治区' },
        { code: '460000', name: '海南省' },
        { code: '500000', name: '重庆市' },
        { code: '510000', name: '四川省' },
        { code: '520000', name: '贵州省' },
        { code: '530000', name: '云南省' },
        { code: '540000', name: '西藏自治区' },
        { code: '610000', name: '陕西省' },
        { code: '620000', name: '甘肃省' },
        { code: '630000', name: '青海省' },
        { code: '640000', name: '宁夏回族自治区' },
        { code: '650000', name: '新疆维吾尔自治区' }
      ],
      cities: {
        '110000': [
          { code: '110100', name: '北京市' }
        ],
        '120000': [
          { code: '120100', name: '天津市' }
        ],
        '130000': [
          { code: '130100', name: '石家庄市' },
          { code: '130200', name: '唐山市' },
          { code: '130300', name: '秦皇岛市' },
          { code: '130400', name: '邯郸市' },
          { code: '130500', name: '邢台市' },
          { code: '130600', name: '保定市' },
          { code: '130700', name: '张家口市' },
          { code: '130800', name: '承德市' },
          { code: '130900', name: '沧州市' },
          { code: '131000', name: '廊坊市' },
          { code: '131100', name: '衡水市' }
        ],
        '140000': [
          { code: '140100', name: '太原市' },
          { code: '140200', name: '大同市' },
          { code: '140300', name: '阳泉市' },
          { code: '140400', name: '长治市' },
          { code: '140500', name: '晋城市' },
          { code: '140600', name: '朔州市' },
          { code: '140700', name: '晋中市' },
          { code: '140800', name: '运城市' },
          { code: '140900', name: '忻州市' },
          { code: '141000', name: '临汾市' },
          { code: '141100', name: '吕梁市' }
        ],
        '320000': [
          { code: '320100', name: '南京市' },
          { code: '320200', name: '无锡市' },
          { code: '320300', name: '徐州市' },
          { code: '320400', name: '常州市' },
          { code: '320500', name: '苏州市' },
          { code: '320600', name: '南通市' },
          { code: '320700', name: '连云港市' },
          { code: '320800', name: '淮安市' },
          { code: '320900', name: '盐城市' },
          { code: '321000', name: '扬州市' },
          { code: '321100', name: '镇江市' },
          { code: '321200', name: '泰州市' },
          { code: '321300', name: '宿迁市' }
        ],
        '330000': [
          { code: '330100', name: '杭州市' },
          { code: '330200', name: '宁波市' },
          { code: '330300', name: '温州市' },
          { code: '330400', name: '嘉兴市' },
          { code: '330500', name: '湖州市' },
          { code: '330600', name: '绍兴市' },
          { code: '330700', name: '金华市' },
          { code: '330800', name: '衢州市' },
          { code: '330900', name: '舟山市' },
          { code: '331000', name: '台州市' },
          { code: '331100', name: '丽水市' }
        ],
        '440000': [
          { code: '440100', name: '广州市' },
          { code: '440200', name: '韶关市' },
          { code: '440300', name: '深圳市' },
          { code: '440400', name: '珠海市' },
          { code: '440500', name: '汕头市' },
          { code: '440600', name: '佛山市' },
          { code: '440700', name: '江门市' },
          { code: '440800', name: '湛江市' },
          { code: '440900', name: '茂名市' },
          { code: '441200', name: '肇庆市' },
          { code: '441300', name: '惠州市' },
          { code: '441400', name: '梅州市' },
          { code: '441500', name: '汕尾市' },
          { code: '441600', name: '河源市' },
          { code: '441700', name: '阳江市' },
          { code: '441800', name: '清远市' },
          { code: '441900', name: '东莞市' },
          { code: '442000', name: '中山市' },
          { code: '445100', name: '潮州市' },
          { code: '445200', name: '揭阳市' },
          { code: '445300', name: '云浮市' }
        ],
        '510000': [
          { code: '510100', name: '成都市' },
          { code: '510300', name: '自贡市' },
          { code: '510400', name: '攀枝花市' },
          { code: '510500', name: '泸州市' },
          { code: '510600', name: '德阳市' },
          { code: '510700', name: '绵阳市' },
          { code: '510800', name: '广元市' },
          { code: '510900', name: '遂宁市' },
          { code: '511000', name: '内江市' },
          { code: '511100', name: '乐山市' },
          { code: '511300', name: '南充市' },
          { code: '511400', name: '眉山市' },
          { code: '511500', name: '宜宾市' },
          { code: '511600', name: '广安市' },
          { code: '511700', name: '达州市' },
          { code: '511800', name: '雅安市' },
          { code: '511900', name: '巴中市' },
          { code: '512000', name: '资阳市' }
        ]
      },
      districts: {
        '110100': [
          { code: '110101', name: '东城区' },
          { code: '110102', name: '西城区' },
          { code: '110105', name: '朝阳区' },
          { code: '110106', name: '丰台区' },
          { code: '110107', name: '石景山区' },
          { code: '110108', name: '海淀区' },
          { code: '110109', name: '门头沟区' },
          { code: '110111', name: '房山区' },
          { code: '110112', name: '通州区' },
          { code: '110113', name: '顺义区' },
          { code: '110114', name: '昌平区' },
          { code: '110115', name: '大兴区' },
          { code: '110116', name: '怀柔区' },
          { code: '110117', name: '平谷区' },
          { code: '110118', name: '密云区' },
          { code: '110119', name: '延庆区' }
        ],
        '120100': [
          { code: '120101', name: '和平区' },
          { code: '120102', name: '河东区' },
          { code: '120103', name: '河西区' },
          { code: '120104', name: '南开区' },
          { code: '120105', name: '河北区' },
          { code: '120106', name: '红桥区' },
          { code: '120110', name: '东丽区' },
          { code: '120111', name: '西青区' },
          { code: '120112', name: '津南区' },
          { code: '120113', name: '北辰区' },
          { code: '120114', name: '武清区' },
          { code: '120115', name: '宝坻区' },
          { code: '120116', name: '滨海新区' },
          { code: '120117', name: '宁河区' },
          { code: '120118', name: '静海区' },
          { code: '120119', name: '蓟州区' }
        ],
        '320100': [
          { code: '320102', name: '玄武区' },
          { code: '320104', name: '秦淮区' },
          { code: '320105', name: '建邺区' },
          { code: '320106', name: '鼓楼区' },
          { code: '320111', name: '浦口区' },
          { code: '320113', name: '栖霞区' },
          { code: '320114', name: '雨花台区' },
          { code: '320115', name: '江宁区' },
          { code: '320116', name: '六合区' },
          { code: '320117', name: '溧水区' },
          { code: '320118', name: '高淳区' }
        ],
        '320500': [
          { code: '320505', name: '虎丘区' },
          { code: '320506', name: '吴中区' },
          { code: '320507', name: '相城区' },
          { code: '320508', name: '姑苏区' },
          { code: '320509', name: '吴江区' },
          { code: '320581', name: '常熟市' },
          { code: '320582', name: '张家港市' },
          { code: '320583', name: '昆山市' },
          { code: '320585', name: '太仓市' }
        ],
        '330100': [
          { code: '330102', name: '上城区' },
          { code: '330103', name: '下城区' },
          { code: '330104', name: '江干区' },
          { code: '330105', name: '拱墅区' },
          { code: '330106', name: '西湖区' },
          { code: '330108', name: '滨江区' },
          { code: '330109', name: '萧山区' },
          { code: '330110', name: '余杭区' },
          { code: '330111', name: '富阳区' },
          { code: '330122', name: '桐庐县' },
          { code: '330127', name: '淳安县' },
          { code: '330182', name: '建德市' },
          { code: '330185', name: '临安市' }
        ],
        '440100': [
          { code: '440103', name: '荔湾区' },
          { code: '440104', name: '越秀区' },
          { code: '440105', name: '海珠区' },
          { code: '440106', name: '天河区' },
          { code: '440111', name: '白云区' },
          { code: '440112', name: '黄埔区' },
          { code: '440113', name: '番禺区' },
          { code: '440114', name: '花都区' },
          { code: '440115', name: '南沙区' },
          { code: '440117', name: '从化区' },
          { code: '440118', name: '增城区' }
        ],
        '440300': [
          { code: '440303', name: '罗湖区' },
          { code: '440304', name: '福田区' },
          { code: '440305', name: '南山区' },
          { code: '440306', name: '宝安区' },
          { code: '440307', name: '龙岗区' },
          { code: '440308', name: '盐田区' },
          { code: '440309', name: '龙华区' },
          { code: '440310', name: '坪山区' },
          { code: '440311', name: '光明区' }
        ],
        '510100': [
          { code: '510104', name: '锦江区' },
          { code: '510105', name: '青羊区' },
          { code: '510106', name: '金牛区' },
          { code: '510107', name: '武侯区' },
          { code: '510108', name: '成华区' },
          { code: '510112', name: '龙泉驿区' },
          { code: '510113', name: '青白江区' },
          { code: '510114', name: '新都区' },
          { code: '510115', name: '温江区' },
          { code: '510116', name: '双流区' },
          { code: '510117', name: '郫都区' },
          { code: '510118', name: '新津区' },
          { code: '510121', name: '金堂县' },
          { code: '510129', name: '大邑县' },
          { code: '510131', name: '蒲江县' },
          { code: '510181', name: '都江堰市' },
          { code: '510182', name: '彭州市' },
          { code: '510183', name: '邛崃市' },
          { code: '510184', name: '崇州市' },
          { code: '510185', name: '简阳市' }
        ]
      }
    }
    
    // 初始化省份数据
    const initProvinces = () => {
      provinces.value = addressData.provinces
    }
    
    // 根据省份获取城市
    const loadCities = (provinceCode) => {
      if (!provinceCode) {
        cities.value = []
        return
      }
      
      cities.value = addressData.cities[provinceCode] || []
    }
    
    // 根据城市获取区县
    const loadDistricts = (cityCode) => {
      if (!cityCode) {
        districts.value = []
        return
      }
      
      districts.value = addressData.districts[cityCode] || []
    }
    
    // 省份变化
    const onProvinceChange = () => {
      selectedCity.value = ''
      selectedDistrict.value = ''
      loadCities(selectedProvince.value)
      emitChange()
    }
    
    // 城市变化
    const onCityChange = () => {
      selectedDistrict.value = ''
      loadDistricts(selectedCity.value)
      emitChange()
    }
    
    // 区县变化
    const onDistrictChange = () => {
      emitChange()
    }
    
    // 详细地址变化
    const onDetailChange = () => {
      emitChange()
    }
    
    // 发出变化事件
    const emitChange = () => {
      const addressData = {
        province: selectedProvince.value,
        city: selectedCity.value,
        district: selectedDistrict.value,
        detail: detailAddress.value
      }
      
      emit('update:modelValue', addressData)
      emit('change', addressData)
    }
    
    // 监听modelValue变化
    watch(() => props.modelValue, (newValue) => {
      if (newValue) {
        selectedProvince.value = newValue.province || ''
        selectedCity.value = newValue.city || ''
        selectedDistrict.value = newValue.district || ''
        detailAddress.value = newValue.detail || ''
        
        // 加载对应的城市和区县
        loadCities(selectedProvince.value)
        loadDistricts(selectedCity.value)
      }
    }, { immediate: true })
    
    // 初始化
    onMounted(() => {
      initProvinces()
      loadCities(selectedProvince.value)
      loadDistricts(selectedCity.value)
    })
    
    return {
      selectedProvince,
      selectedCity,
      selectedDistrict,
      detailAddress,
      provinces,
      cities,
      districts,
      onProvinceChange,
      onCityChange,
      onDistrictChange,
      onDetailChange
    }
  }
}
</script>

<style scoped>
.address-selector {
  width: 100%;
}

.address-selector-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.address-selector-row {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.address-select {
  flex: 1;
  padding: 10px 15px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.address-select:focus {
  outline: none;
  border-color: #4a9eff;
  background: rgba(255, 255, 255, 0.1);
}

.address-select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.address-select option {
  background: #1a1a2e;
  color: white;
}

.address-detail-input {
  width: 100%;
}

.address-input {
  width: 100%;
  padding: 10px 15px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 16px;
  transition: all 0.3s;
}

.address-input:focus {
  outline: none;
  border-color: #4a9eff;
  background: rgba(255, 255, 255, 0.1);
}

.address-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.address-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
  .address-selector-row {
    flex-direction: column;
    gap: 10px;
  }
}
</style>