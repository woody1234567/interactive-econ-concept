<script setup lang="ts">
import {
  normalizeProblems,
  type AssessmentProblemInput
} from '~/utils/assessment'

const props = withDefaults(
  defineProps<{
    problems: AssessmentProblemInput[]
    hint?: string
  }>(),
  {
    hint: '展開各題查看題幹與分步驟解析，建議先自行思考推演再核對解答。'
  }
)

const accordionItems = computed(() => normalizeProblems(props.problems))

const customSlots = computed(() =>
  accordionItems.value
    .map(item => item.slot)
    .filter((slotName): slotName is string => Boolean(slotName))
)
</script>

<template>
  <div>
    <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mb-4">
      {{ hint }}
    </p>

    <UAccordion :items="accordionItems" type="multiple">
      <template #body="{ item }">
        <div class="space-y-3 pb-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          <div
            v-if="item.prompt"
            class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3"
          >
            <strong>題目：</strong>{{ item.prompt }}
          </div>

          <div v-if="item.steps.length > 0" class="space-y-2 pl-1">
            <div
              v-for="(step, sIdx) in item.steps"
              :key="sIdx"
              class="flex items-start gap-2"
            >
              <UBadge color="primary" variant="subtle" size="xs" class="mt-0.5 shrink-0">
                步驟 {{ sIdx + 1 }}
              </UBadge>
              <span>{{ step }}</span>
            </div>
          </div>

          <p
            v-else-if="item.content"
            class="whitespace-pre-line leading-relaxed"
          >
            {{ item.content }}
          </p>
        </div>
      </template>

      <template
        v-for="slotName in customSlots"
        :key="slotName"
        #[slotName]="slotProps"
      >
        <slot :name="slotName" v-bind="slotProps" />
      </template>
    </UAccordion>
  </div>
</template>
