import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const tools = [
  {
    title: "Flashcards",
    description: "Review and create flashcards from your notes",
    icon: "fas fa-layer-group",
    gradient: "from-orange-400 to-pink-500",
    bgGradient: "from-orange-50 to-pink-50 dark:from-orange-900/20 dark:to-pink-900/20",
    buttonColor: "orange",
    badge: "23 Due",
    badgeColor: "orange",
    href: "/flashcards",
    preview: "Physics - Chapter 5\nWhat is Newton's first law?"
  },
  {
    title: "Study Plans",
    description: "AI-generated personalized study schedules", 
    icon: "fas fa-calendar-alt",
    gradient: "from-blue-400 to-cyan-500",
    bgGradient: "from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20",
    buttonColor: "blue",
    badge: "On Track",
    badgeColor: "blue",
    href: "/study-plans",
    progress: 78
  },
  {
    title: "Mind Maps",
    description: "Visual concept mapping and connections",
    icon: "fas fa-project-diagram", 
    gradient: "from-purple-400 to-indigo-500",
    bgGradient: "from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20",
    buttonColor: "purple",
    badge: "5 Maps",
    badgeColor: "purple",
    href: "/mind-maps",
  }
];

export function StudyToolsGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {tools.map((tool, index) => (
        <Card key={index} className="hover:shadow-md transition-all duration-300 cursor-pointer group hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-gradient-to-br ${tool.gradient} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <i className={`${tool.icon} text-white text-xl`}></i>
              </div>
              <span className={`text-xs bg-${tool.badgeColor}-100 dark:bg-${tool.badgeColor}-900/20 text-${tool.badgeColor}-800 dark:text-${tool.badgeColor}-200 px-2 py-1 rounded-full`}>
                {tool.badge}
              </span>
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{tool.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{tool.description}</p>
            
            {/* Tool-specific preview */}
            {tool.preview && (
              <div className={`bg-gradient-to-r ${tool.bgGradient} rounded-lg p-3 mb-4`}>
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Physics - Chapter 5</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">What is Newton's first law?</p>
              </div>
            )}
            
            {tool.progress && (
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                  <span>This Week</span>
                  <span>{tool.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className={`bg-gradient-to-r ${tool.gradient} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${tool.progress}%` }}
                  ></div>
                </div>
              </div>
            )}
            
            <Link href={tool.href}>
              <Button 
                className={`w-full bg-${tool.buttonColor}-500 hover:bg-${tool.buttonColor}-600 text-white`}
                data-testid={`button-${tool.title.toLowerCase().replace(' ', '-')}`}
              >
                <i className={`${tool.title === 'Flashcards' ? 'fas fa-play' : tool.title === 'Study Plans' ? 'fas fa-calendar-plus' : 'fas fa-plus'} mr-2`}></i>
                {tool.title === 'Flashcards' ? 'Start Review' : tool.title === 'Study Plans' ? 'View Plans' : 'Create Map'}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
