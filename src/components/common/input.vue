<template>
  <div class="custom-input">
    <label :for="id">{{ label }}</label>
    <input
      :id="id"
      :type="type"
      v-model="inputValue"
      @input="validateInput"
      @blur="validateInput"
      :class="{ 'is-invalid': isInvalid }"
    />
    <div v-if="isInvalid" class="error-message">{{ errorMessage }}</div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, defineProps, defineEmits } from 'vue';

const props = defineProps({
  label: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: 'text',
  },
  modelValue: {
    type: String,
    default: '',
  },
  validator: {
    type: Function,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue', 'validate']);

const inputValue = ref(props.modelValue);
const isInvalid = ref(false);
const errorMessage = ref('');

watch(inputValue, (newValue) => {
  emit('update:modelValue', newValue);
});

const validateInput = () => {
  const result = props.validator(inputValue.value);
  isInvalid.value = result.isValid === false;
  errorMessage.value = result.message || '';
  emit('validate', { id: props.id, isValid: result.isValid });
};
</script>

<style scoped>
.custom-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.custom-input input {
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.custom-input input.is-invalid {
  border-color: red;
}

.error-message {
  color: red;
  font-size: 0.875rem;
}
</style>